alter table public.site_content
  add column icon text
  constraint site_content_log_icon check (
    icon is null or
    (kind = 'log' and icon in ('crystal', 'home', 'rocket', 'code', 'fix', 'palette', 'album', 'music', 'message', 'game', 'heart'))
  );

comment on column public.site_content.icon is 'Optional log icon key. NULL selects an automatic icon. Photos do not use this field.';
