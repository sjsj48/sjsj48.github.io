alter table public.guest_replies
 add column reply_to_id uuid,
 add constraint guest_replies_thread_reply_key unique (message_id, id),
 add constraint guest_replies_not_self check (reply_to_id is distinct from id),
 add constraint guest_replies_same_thread foreign key (message_id, reply_to_id)
 references public.guest_replies (message_id, id) on delete set null (reply_to_id);
create index guest_replies_reply_target_idx on public.guest_replies (message_id, reply_to_id) where reply_to_id is not null;
grant insert (reply_to_id) on public.guest_replies to anon, authenticated;
