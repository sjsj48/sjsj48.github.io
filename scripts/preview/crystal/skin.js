// Same public profile provider as the homepage companion. Only the name leaves
// the page in the profile request. The second request carries a texture ID.
const profileBase = 'https://skinrender.dev/api/profile/';
const playerName = /^[A-Za-z0-9_]{1,16}$/;
const textureURL = /^https:\/\/textures\.minecraft\.net\/texture\/([0-9a-f]{40,64})$/;
const problem = message => new Error(message);

async function get(url, signal, isProfile = false) {
  const res = await fetch(url, {
    mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer',
    redirect: 'error', cache: 'no-store', signal
  });
  if (res.status === 429) throw problem('查询太频繁，请稍后再试。');
  if (isProfile && [400, 404, 204].includes(res.status))
    throw problem('找不到这个 Java 版玩家的公开档案，请核对玩家名。');
  if (!res.ok) throw problem(isProfile ? '档案服务暂不可用，请稍后再试。' : '皮肤图片暂时无法读取，请重试。');
  if (Number(res.headers.get('Content-Length')) > 65536) throw problem('皮肤数据过大。');
  return res;
}

// A 64×32 skin has only right limbs. Mirror each face separately, swapping
// the inside and outside faces. The old hat region may have an opaque filler.
function extendLegacy(ctx, image) {
  ctx.save();
  ctx.scale(-1, 1);
  for (const [src, dst] of [[0,16],[40,32]]) {
    for (const [from, to, y, h] of [[4,4,16,4],[8,8,16,4],[0,8,20,12],[4,4,20,12],[8,0,20,12],[12,12,20,12]]) {
      ctx.drawImage(image, src+from, y, 4, h, -(dst+to+4), y+32, 4, h);
    }
  }
  ctx.restore();
  const {data} = ctx.getImageData(32, 0, 32, 32);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 128) return;
  ctx.clearRect(32, 0, 32, 16);
}

async function normalise(res) {
  const bytes = new Uint8Array(await res.arrayBuffer());
  const header = new DataView(bytes.buffer);
  if (bytes.length < 33 || bytes.length > 65536 ||
      header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a ||
      header.getUint32(8) !== 13 || header.getUint32(12) !== 0x49484452)
    throw problem('无法识别返回的皮肤图片。');
  const height = header.getUint32(20);
  if (header.getUint32(16) !== 64 || ![32, 64].includes(height))
    throw problem('只支持 64×64 或 64×32 的 Java 版皮肤。');

  const image = new Image();
  const src = URL.createObjectURL(new Blob([bytes], {type: 'image/png'}));
  try {
    image.src = src;
    await image.decode();
  } catch {
    throw problem('皮肤图片损坏，无法解码。');
  } finally {
    URL.revokeObjectURL(src);
  }
  if (image.naturalWidth !== 64 || image.naturalHeight !== height)
    throw problem('皮肤尺寸校验失败。');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) throw problem('浏览器暂时无法处理皮肤图片。');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0);
  if (height === 32) extendLegacy(ctx, image);
  // Enforce Java Edition's opaque base layers without filling the overlays.
  for (const [x,y,w,h] of [[0,0,32,16],[0,16,64,16],[16,48,32,16]]) {
    const pixels = ctx.getImageData(x,y,w,h);
    for (let i=3; i<pixels.data.length; i+=4) pixels.data[i] = 255;
    ctx.putImageData(pixels,x,y);
  }
  return {url:canvas.toDataURL('image/png'), legacy:height === 32};
}

export async function lookup(name, signal) {
  name = typeof name === 'string' ? name.trim() : '';
  if (!playerName.test(name)) throw problem('请输入 1 至 16 位英文字母、数字或下划线组成的 Java 版玩家名。');
  const cancel = () => new DOMException('已取消皮肤查询。', 'AbortError');
  if (signal?.aborted) throw cancel();
  const controller = new AbortController();
  const stop = () => controller.abort();
  signal?.addEventListener('abort', stop, {once:true});
  const timer = setTimeout(stop, 12000);
  try {
    const res = await get(profileBase + encodeURIComponent(name), controller.signal, true);
    const profile = await res.json();
    const uuid = typeof profile?.uuid === 'string' ? profile.uuid.replaceAll('-', '').toLowerCase() : '';
    if (!/^[0-9a-f]{32}$/.test(uuid) || !playerName.test(profile.name) ||
        profile.name.toLowerCase() !== name.toLowerCase())
      throw problem('档案和玩家名不匹配，请重试。');
    const hash = typeof profile.skinUrl === 'string' && textureURL.exec(profile.skinUrl)?.[1];
    if (!hash || (profile.skinHash && profile.skinHash !== hash))
      throw problem('这个玩家没有可用的公开皮肤。');
    if (!['classic','slim'].includes(profile.model))
      throw problem('无法确认这个玩家的手臂模型。');
    const texture = await get(profile.skinUrl, controller.signal);
    const {url,legacy} = await normalise(texture);
    if (controller.signal.aborted) throw cancel();
    return {name:profile.name, uuid, slim:!legacy && profile.model === 'slim', url};
  } catch (error) {
    if (signal?.aborted) throw cancel();
    if (controller.signal.aborted) throw problem('皮肤查询超时，请重试。');
    if (error instanceof TypeError || error instanceof SyntaxError)
      throw problem('无法读取公开皮肤，请检查网络或稍后再试。');
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}
