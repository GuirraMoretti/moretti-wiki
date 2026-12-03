-- Add optional thumbnail image_url column to honors, news, publications, and projects.

alter table public.honors add column if not exists image_url text;
alter table public.news add column if not exists image_url text;
alter table public.publications add column if not exists image_url text;
alter table public.projects add column if not exists image_url text;

-- Add UFC Informa IHC Quixadá news item (upload thumbnail anytime via /admin/news)
insert into public.news (id, date, title, summary, url, published)
values (
  '20000000-0000-4000-8000-000000000006',
  '2026-10',
  '{
    "en": "Brazil''s main Human-Computer Interaction conference (IHC) kicks off at UFC Campus Quixadá",
    "pt": "Principal evento de Interação Humano-Computador no Brasil tem início no Campus de Quixadá",
    "es": "El principal evento de Interacción Humano-Computadora de Brasil comienza en el Campus de Quixadá"
  }'::jsonb,
  '{
    "en": "Coverage by UFC Informa on the Brazilian Symposium on Human Factors in Computing Systems (IHC) hosted at UFC Quixadá.",
    "pt": "Matéria no UFC Informa sobre o Simpósio Brasileiro sobre Fatores Humanos em Sistemas Computacionais (IHC) sediado na UFC Quixadá.",
    "es": "Cobertura de UFC Informa sobre el Simposio Brasileño sobre Factores Humanos en Sistemas Computacionales (IHC) en la UFC Quixadá."
  }'::jsonb,
  'https://ufcinforma.ufc.br/pt/noticias/principal-evento-de-interacao-humano-computador-no-brasil-tem-inicio-no-campus-de-quixada',
  true
)
on conflict (id) do nothing;
