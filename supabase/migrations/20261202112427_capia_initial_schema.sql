create schema if not exists capia_private;
revoke all on schema capia_private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Apprenant' check (char_length(display_name) between 2 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.learning_paths (
  id text primary key, title text not null, description text not null, level_name text not null,
  sort_order integer not null unique check (sort_order > 0), is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.skills (
  id text primary key, title text not null, description text not null,
  is_published boolean not null default true
);
create table public.missions (
  id text primary key, path_id text not null references public.learning_paths(id) on delete cascade,
  title text not null, description text not null, summary text not null,
  sort_order integer not null check (sort_order > 0), xp_reward integer not null check (xp_reward between 1 and 500),
  estimate_minutes integer not null default 10 check (estimate_minutes > 0), required boolean not null default true,
  is_published boolean not null default false, prompt_text text not null,
  answer_options jsonb not null default '[]'::jsonb check (jsonb_typeof(answer_options) = 'array'),
  unique (path_id, sort_order)
);
create table public.mission_skills (
  mission_id text not null references public.missions(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  primary key (mission_id, skill_id)
);
create table capia_private.mission_answer_keys (
  mission_id text primary key references public.missions(id) on delete cascade,
  correct_answer_id text not null, hint text not null
);
revoke all on table capia_private.mission_answer_keys from public, anon, authenticated;

create table public.user_mission_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  mission_id text not null references public.missions(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);
create table public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mission_id text not null references public.missions(id) on delete restrict,
  amount integer not null check (amount between 1 and 500),
  reason text not null check (reason in ('mission_completed', 'assessment_passed')),
  created_at timestamptz not null default now(), unique (user_id, mission_id, reason)
);
create table public.user_skills (
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  unlocked_by_mission_id text not null references public.missions(id) on delete restrict,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, skill_id)
);
create table public.certification_tracks (
  id text primary key, title text not null, description text not null,
  minimum_score integer not null check (minimum_score between 1 and 100),
  required_project boolean not null default true, is_published boolean not null default false
);
create table public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_track_id text not null references public.certification_tracks(id) on delete restrict,
  score integer not null check (score between 0 and 100), passed boolean not null,
  created_at timestamptz not null default now()
);
create table public.user_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_track_id text not null references public.certification_tracks(id) on delete restrict,
  verification_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  issued_at timestamptz not null default now(), unique (user_id, certification_track_id)
);

create index missions_path_order_idx on public.missions(path_id, sort_order);
create index xp_events_user_created_idx on public.xp_events(user_id, created_at desc);
create index assessment_attempts_user_created_idx on public.assessment_attempts(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.learning_paths enable row level security;
alter table public.skills enable row level security;
alter table public.missions enable row level security;
alter table public.mission_skills enable row level security;
alter table public.user_mission_progress enable row level security;
alter table public.xp_events enable row level security;
alter table public.user_skills enable row level security;
alter table public.certification_tracks enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.user_certificates enable row level security;

revoke all on public.profiles, public.learning_paths, public.skills, public.missions,
  public.mission_skills, public.user_mission_progress, public.xp_events, public.user_skills,
  public.certification_tracks, public.assessment_attempts, public.user_certificates
from anon, authenticated;
grant select on public.learning_paths, public.skills, public.missions, public.mission_skills,
  public.certification_tracks to anon, authenticated;
grant select on public.profiles, public.user_mission_progress, public.xp_events,
  public.user_skills, public.assessment_attempts, public.user_certificates to authenticated;
grant update (display_name, updated_at) on public.profiles to authenticated;

create policy "Published learning paths are readable" on public.learning_paths for select to anon, authenticated using (is_published);
create policy "Published skills are readable" on public.skills for select to anon, authenticated using (is_published);
create policy "Published missions are readable" on public.missions for select to anon, authenticated using (
  is_published and exists (select 1 from public.learning_paths p where p.id = path_id and p.is_published)
);
create policy "Published mission skills are readable" on public.mission_skills for select to anon, authenticated using (
  exists (select 1 from public.missions m where m.id = mission_id and m.is_published)
);
create policy "Users can read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can update their own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users can read their own mission progress" on public.user_mission_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can read their own XP history" on public.xp_events for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can read their own skills" on public.user_skills for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can read their own assessment attempts" on public.assessment_attempts for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can read their own certificates" on public.user_certificates for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    case
      when char_length(trim(new.raw_user_meta_data ->> 'display_name')) between 2 and 60
        then left(trim(new.raw_user_meta_data ->> 'display_name'), 60)
      else 'Apprenant'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.complete_mission(p_mission_id text, p_answer_id text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_path_id text;
  v_sort_order integer;
  v_xp_reward integer;
  v_correct_answer text;
  v_hint text;
  v_inserted_mission text;
  v_unlocked_skills jsonb;
  v_completed_count integer;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  select m.path_id, m.sort_order, m.xp_reward into v_path_id, v_sort_order, v_xp_reward
  from public.missions m join public.learning_paths p on p.id = m.path_id
  where m.id = p_mission_id and m.is_published and p.is_published;
  if not found then raise exception 'Mission is unavailable' using errcode = '22023'; end if;
  if exists (
    select 1 from public.missions earlier
    where earlier.path_id = v_path_id and earlier.required and earlier.sort_order < v_sort_order and earlier.is_published
      and not exists (select 1 from public.user_mission_progress done
        where done.user_id = v_user_id and done.mission_id = earlier.id)
  ) then raise exception 'Complete earlier missions first' using errcode = '22023'; end if;
  if exists (select 1 from public.user_mission_progress done where done.user_id = v_user_id and done.mission_id = p_mission_id) then
    select count(*)::integer into v_completed_count from public.user_mission_progress done
    join public.missions m on m.id = done.mission_id
    where done.user_id = v_user_id and m.path_id = v_path_id;
    return jsonb_build_object('correct', true, 'already_completed', true, 'xp_awarded', 0,
      'completed_count', v_completed_count, 'unlocked_skills', '[]'::jsonb);
  end if;
  select k.correct_answer_id, k.hint into v_correct_answer, v_hint
  from capia_private.mission_answer_keys k where k.mission_id = p_mission_id;
  if v_correct_answer is null then raise exception 'Mission evaluation is unavailable' using errcode = '22023'; end if;
  if p_answer_id is distinct from v_correct_answer then
    return jsonb_build_object('correct', false, 'hint', v_hint, 'xp_awarded', 0);
  end if;
  insert into public.user_mission_progress (user_id, mission_id) values (v_user_id, p_mission_id)
  on conflict (user_id, mission_id) do nothing returning mission_id into v_inserted_mission;
  if v_inserted_mission is null then
    return jsonb_build_object('correct', true, 'already_completed', true, 'xp_awarded', 0);
  end if;
  insert into public.xp_events (user_id, mission_id, amount, reason)
  values (v_user_id, p_mission_id, v_xp_reward, 'mission_completed');
  insert into public.user_skills (user_id, skill_id, unlocked_by_mission_id)
  select v_user_id, ms.skill_id, p_mission_id from public.mission_skills ms where ms.mission_id = p_mission_id
  on conflict (user_id, skill_id) do nothing;
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title)), '[]'::jsonb)
  into v_unlocked_skills from public.mission_skills ms join public.skills s on s.id = ms.skill_id
  where ms.mission_id = p_mission_id;
  select count(*)::integer into v_completed_count from public.user_mission_progress done
  join public.missions m on m.id = done.mission_id where done.user_id = v_user_id and m.path_id = v_path_id;
  return jsonb_build_object('correct', true, 'already_completed', false, 'xp_awarded', v_xp_reward,
    'completed_count', v_completed_count, 'unlocked_skills', v_unlocked_skills);
end;
$$;
revoke all on function public.complete_mission(text, text) from public, anon;
grant execute on function public.complete_mission(text, text) to authenticated;

insert into public.learning_paths (id, title, description, level_name, sort_order, is_published)
values ('explorateur-ia', 'Explorateur de l’IA', 'Les bases pour découvrir et utiliser l’intelligence artificielle avec confiance.', 'Apprenti IA', 1, true);
insert into public.skills (id, title, description) values
  ('bases-ia', 'Comprendre l’IA', 'Les notions essentielles de l’intelligence artificielle.'),
  ('conversation-ia', 'Formuler une demande', 'Donner un contexte clair à un assistant IA.'),
  ('prompt-precis', 'Créer un prompt précis', 'Construire une consigne complète et utile.'),
  ('creation-ia', 'Créer avec l’IA', 'Mettre l’IA au service d’un objectif concret.');
insert into public.missions (id, path_id, title, description, summary, sort_order, xp_reward, estimate_minutes, is_published, prompt_text, answer_options) values
  ('decouvrir-ia', 'explorateur-ia', 'Découvrir l’intelligence artificielle', 'Repère les usages de l’IA autour de toi et comprends les idées de base.', 'Les bases de l’intelligence artificielle', 1, 20, 8, true, 'Quel exemple décrit le mieux un assistant d’intelligence artificielle ?', '[{"id":"search","label":"Un moteur qui retrouve des pages déjà publiées."},{"id":"assistant","label":"Un outil qui analyse ta demande et génère une réponse à partir de son apprentissage."},{"id":"calculator","label":"Une calculatrice qui effectue toujours le même calcul."}]'::jsonb),
  ('premiere-conversation', 'explorateur-ia', 'Parler à une intelligence artificielle', 'Découvre comment donner du contexte et demander une réponse adaptée.', 'Ta première conversation', 2, 30, 8, true, 'Que faut-il ajouter à une demande pour recevoir une réponse adaptée ?', '[{"id":"short","label":"La raccourcir au maximum."},{"id":"context","label":"Le contexte et le résultat que tu attends."},{"id":"repeat","label":"Répéter la même demande plusieurs fois."}]'::jsonb),
  ('art-du-prompt', 'explorateur-ia', 'L’art de bien parler à l’IA', 'Choisis une consigne qui aide l’IA à produire un résultat précis.', 'Construire un prompt utile', 3, 30, 10, true, 'Luc prépare une affiche pour la collecte de livres de son association. Quel prompt aidera le mieux l’IA ?', '[{"id":"vague","label":"Fais une affiche pour nous."},{"id":"precis","label":"Écris un message joyeux pour inviter les familles à donner des livres jeunesse samedi, de 10 h à 16 h, à la médiathèque. Ajoute un titre court et une phrase d’invitation."},{"id":"creative","label":"Écris quelque chose de sympa sur les livres."}]'::jsonb),
  ('creer-avec-ia', 'explorateur-ia', 'Créer avec l’IA', 'Mets tes nouvelles compétences en pratique pour aider une association.', 'Ton premier défi créatif', 4, 50, 15, true, 'L’association veut faire connaître sa collecte de livres aux familles. Choisis la consigne la plus utile.', '[{"id":"vague","label":"Fais une publication."},{"id":"precis","label":"Prépare une publication joyeuse pour inviter les familles à donner des livres jeunesse samedi à la médiathèque. Ajoute un titre, les horaires et une phrase pour expliquer à qui donner les livres."},{"id":"open","label":"Écris quelque chose de créatif sur les livres."}]'::jsonb);
insert into public.mission_skills (mission_id, skill_id) values
  ('decouvrir-ia', 'bases-ia'), ('premiere-conversation', 'conversation-ia'),
  ('art-du-prompt', 'prompt-precis'), ('creer-avec-ia', 'creation-ia');
insert into capia_private.mission_answer_keys (mission_id, correct_answer_id, hint) values
  ('decouvrir-ia', 'assistant', 'L’IA ne se contente pas de retrouver une page : elle produit une réponse à ta demande.'),
  ('premiere-conversation', 'context', 'Pense à préciser pourquoi tu poses la question et ce que tu veux obtenir.'),
  ('art-du-prompt', 'precis', 'Cherche les détails qui donnent le public, le lieu, le moment et le résultat attendu.'),
  ('creer-avec-ia', 'precis', 'Un bon prompt décrit le public, l’objectif et les informations indispensables.');
insert into public.certification_tracks (id, title, description, minimum_score, required_project, is_published)
values ('fondamentaux-ia', 'Maîtrise des fondamentaux de l’IA', 'Évaluation interne des fondamentaux, des prompts et de l’utilisation réfléchie de l’IA.', 80, true, true);;
