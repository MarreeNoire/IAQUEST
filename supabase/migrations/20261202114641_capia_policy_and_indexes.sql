create policy "Published certification tracks are readable"
  on public.certification_tracks
  for select
  to anon, authenticated
  using (is_published);

create index assessment_attempts_track_idx on public.assessment_attempts(certification_track_id);
create index mission_skills_skill_idx on public.mission_skills(skill_id);
create index user_certificates_track_idx on public.user_certificates(certification_track_id);
create index user_mission_progress_mission_idx on public.user_mission_progress(mission_id);
create index user_skills_skill_idx on public.user_skills(skill_id);
create index user_skills_mission_idx on public.user_skills(unlocked_by_mission_id);
create index xp_events_mission_idx on public.xp_events(mission_id);

comment on function public.complete_mission(text, text) is
  'Intentional SECURITY DEFINER RPC: only authenticated may execute it; it verifies auth.uid(), mission order, the private answer key, and writes XP atomically.';;
