-- Story 4: Idempotent Initial Seed Data (EN / PT / ES)
-- Uses deterministic UUIDs + ON CONFLICT DO NOTHING so re-running is always safe.

-- 1. Admin allowlist
insert into public.admin_users (email)
values ('guilherme.morettti@gmail.com')
on conflict (email) do nothing;

-- 2. Singleton site_profile
insert into public.site_profile (
  id, full_name, headline, bio, extended_bio, callout,
  email, headshot_url, cv_pdf_url, linkedin_url, github_url
)
values (
  'main',
  'Guilherme Lima Moretti',
  '{
    "en": "Product Ops / AI Builder + Research",
    "pt": "Product Ops / AI Builder + Pesquisa",
    "es": "Product Ops / AI Builder + Investigación"
  }'::jsonb,
  '{
    "en": "I work at the intersection of Technical Product Operations, AI workflow engineering, and applied research. A B.S. in Information Systems graduate from the Federal University of Ceará (UFC) with an international exchange at Universidad de Cádiz (Spain), I started in Product Management and evolved into a Builder — using SQL, Python, Multi-Agent RAG, and workflow automation to build the data and operational infrastructure that helps product teams decide faster. At ABC Fitness Evo (8,500+ businesses across 18+ LATAM countries) and LIA (real-time Voice AI simulations), my industry work directly informs my academic research in Product Ops maturity, HCI, and agentic systems — and vice versa.",
    "pt": "Atuo na interseção entre Product Operations Técnico, engenharia de workflows com IA e pesquisa aplicada. Formado em Sistemas de Informação pela Universidade Federal do Ceará (UFC) com intercâmbio acadêmico na Universidad de Cádiz (Espanha), comecei em Product Management e evoluí para um perfil Builder — usando SQL, Python, Multi-Agent RAG e automação para construir a infraestrutura de dados e operações que permite a times de produto decidirem mais rápido. Na ABC Fitness Evo (8.500+ empresas em 18+ países da LATAM) e na LIA (simulações de vendas com IA de voz em tempo real), minha prática de indústria alimenta diretamente minha pesquisa em maturidade de Product Ops, IHC e sistemas agênticos — e vice-versa.",
    "es": "Trabajo en la intersección entre Product Operations Técnico, ingeniería de workflows con IA e investigación aplicada. Graduado en Sistemas de Información por la Universidad Federal de Ceará (UFC) con intercambio académico en la Universidad de Cádiz (España), comencé en Product Management y evolucioné hacia un perfil Builder — utilizando SQL, Python, Multi-Agent RAG y automatización para construir la infraestructura de datos y operaciones que ayuda a los equipos de producto a decidir más rápido. En ABC Fitness Evo (8.500+ empresas en 18+ países de LATAM) y en LIA (simulaciones de ventas con IA de voz en tiempo real), mi trabajo en la industria alimenta directamente mi investigación en madurez de Product Ops, IHC y sistemas agénticos — y viceversa."
  }'::jsonb,
  '{
    "en": "I began my career as a Product Manager, discovering firsthand the operational drag, fragmented tooling, and data bottlenecks that slow down product teams. That realization pushed me into a Builder role: instead of only documenting processes, I design and ship the SQL pipelines, delivery visibility dashboards, internal tools, and AI-assisted workflows that keep product organizations moving.\n\nAt the same time, I treat real-world operational problems as research questions. My undergraduate thesis at UFC investigated how software companies structure and derive value from Product Operations across 9 international practitioners. My multi-agent RAG research — published in REIC/SBC and awarded Best Poster at WESAAC 2025 — directly powered production App Store feedback intelligence at ABC Fitness Evo. Running industry building and applied research together keeps my engineering grounded in rigor and my research grounded in real impact.",
    "pt": "Comecei minha trajetória como Product Manager, vivenciando de perto o atrito operacional, a fragmentação de ferramentas e os gargalos de dados que travam times de produto. Essa percepção me levou a um perfil Builder: em vez de apenas documentar processos, eu projeto e coloco em produção pipelines SQL, dashboards de visibilidade de entrega, ferramentas internas e workflows com IA que aceleram decisões.\n\nAo mesmo tempo, trato problemas operacionais reais como perguntas de pesquisa. Meu TCC na UFC investigou como empresas de software estruturam e extraem valor de Product Operations com 9 profissionais internacionais. Minha pesquisa em Multi-Agent RAG — publicada na REIC/SBC e premiada como Melhor Pôster no WESAAC 2025 — alimentou diretamente a triagem de feedbacks na App Store em produção na ABC Fitness Evo. Manter indústria e pesquisa aplicada caminhando juntas garante rigor na engenharia e impacto real na pesquisa.",
    "es": "Comencé mi carrera como Product Manager, viviendo de primera mano la fricción operativa, la fragmentación de herramientas y los cuellos de botella de datos que frenan a los equipos de producto. Esa experiencia me llevó a un perfil Builder: en lugar de solo documentar procesos, diseño y pongo en producción pipelines SQL, dashboards de visibilidad de entrega, herramientas internas y flujos con IA.\n\nAl mismo tiempo, trato los problemas operativos reales como preguntas de investigación. Mi tesis de grado en la UFC estudió cómo las empresas de software estructuran y obtienen valor de Product Operations a partir de 9 profesionales internacionales. Mi investigación en Multi-Agent RAG — publicada en REIC/SBC y premiada como Mejor Póster en WESAAC 2025 — impulsó directamente la inteligencia de feedback de App Store en producción en ABC Fitness Evo. Unir construcción en la industria e investigación aplicada mantiene mi ingeniería rigurosa y mi investigación conectada al impacto real."
  }'::jsonb,
  '{
    "en": "I am open to remote Technical Product Operations, Product Analytics, and AI Automation opportunities (Global / LATAM / Italy), as well as M.Sc. and research collaborations in Product Operations, HCI, and Agentic AI.",
    "pt": "Estou aberto a oportunidades remotas em Product Operations Técnico, Product Analytics e Automação com IA (Global / LATAM / Itália), além de colaborações de mestrado e pesquisa em Product Operations, IHC e IA Agêntica.",
    "es": "Estoy abierto a oportunidades remotas en Product Operations Técnico, Product Analytics y Automatización con IA (Global / LATAM / Italia), así como colaboraciones de maestría e investigación en Product Operations, IHC e IA Agéntica."
  }'::jsonb,
  'guilherme.morettti@gmail.com',
  null,
  null,
  'https://www.linkedin.com/in/guimoretti',
  'https://github.com/GuirraMoretti'
)
on conflict (id) do nothing;

-- 3. Honors
insert into public.honors (id, title, note, year, url, display_order, published) values
  (
    '10000000-0000-4000-8000-000000000001',
    '{"en":"Summa Cum Laude Undergraduate Thesis (10.0 / 10.0)","pt":"TCC com Distinção Máxima — Summa Cum Laude (10,0 / 10,0)","es":"Tesis de Grado con Distinción Máxima — Summa Cum Laude (10,0 / 10,0)"}'::jsonb,
    '{"en":"B.S. in Information Systems, UFC — Product Operations Maturity in Software Companies (RIUFC: 85966).","pt":"Sistemas de Informação, UFC — Estruturação de Product Ops em empresas de software (RIUFC: 85966).","es":"Sistemas de Información, UFC — Estructuración de Product Ops en empresas de software (RIUFC: 85966)."}'::jsonb,
    '2026', 'https://repositorio.ufc.br/handle/riufc/85966', 1, true
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    '{"en":"International Exchange Merit Scholarship (<1% acceptance)","pt":"Bolsa de Mérito para Intercâmbio Internacional (<1% de aprovação)","es":"Beca de Mérito para Intercambio Internacional (<1% de aceptación)"}'::jsonb,
    '{"en":"Selected for international academic exchange at Universidad de Cádiz, Spain.","pt":"Selecionado para intercâmbio acadêmico na Universidad de Cádiz, Espanha.","es":"Seleccionado para intercambio académico en la Universidad de Cádiz, España."}'::jsonb,
    '2026', '/about', 2, true
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    '{"en":"IHC 2026 Accepted Scientific Poster","pt":"Pôster Científico Aceito no IHC 2026","es":"Póster Científico Aceptado en IHC 2026"}'::jsonb,
    '{"en":"Brazilian Symposium on Human Factors in Computing Systems — Operational Paradigms for User Feedback Analysis.","pt":"Simpósio Brasileiro sobre Fatores Humanos em Sistemas Computacionais — Paradigmas para Análise de Feedback.","es":"Simposio Brasileño sobre Factores Humanos en Sistemas Computacionales — Paradigmas para Análisis de Feedback."}'::jsonb,
    '2026', '/research', 3, true
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    '{"en":"REIC / SBC Peer-Reviewed Publication","pt":"Publicação Revisada por Pares — REIC / SBC","es":"Publicación Revisada por Pares — REIC / SBC"}'::jsonb,
    '{"en":"Multi-Agent RAG Workflow for Organizational Knowledge Retrieval (DOI: 10.5753/reic.2026.7184).","pt":"Workflow Multiagentes para Recuperação de Informação Organizacional (DOI: 10.5753/reic.2026.7184).","es":"Workflow Multiagente para Recuperación de Información Organizacional (DOI: 10.5753/reic.2026.7184)."}'::jsonb,
    '2026', 'https://doi.org/10.5753/reic.2026.7184', 4, true
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    '{"en":"WESAAC 2025 Best Poster Award","pt":"Prêmio de Melhor Pôster — WESAAC 2025","es":"Premio al Mejor Póster — WESAAC 2025"}'::jsonb,
    '{"en":"Awarded for Multi-Agent RAG architecture for organizational knowledge retrieval.","pt":"Premiado pela arquitetura Multi-Agent RAG para recuperação de conhecimento organizacional.","es":"Premiado por la arquitectura Multi-Agent RAG para recuperación de conocimiento organizacional."}'::jsonb,
    '2025', '/research', 5, true
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    '{"en":"Empreende UFC Venture Awards (2x)","pt":"Prêmios de Empreendedorismo Empreende UFC (2x)","es":"Premios de Emprendimiento Empreende UFC (2x)"}'::jsonb,
    '{"en":"Recognized across two consecutive editions of the UFC startup acceleration program (Petwalk).","pt":"Reconhecido em duas edições consecutivas do programa de aceleração da UFC (Petwalk).","es":"Reconocido en dos ediciones consecutivas del programa de aceleración de la UFC (Petwalk)."}'::jsonb,
    '2023–2024', '/about', 6, true
  )
on conflict (id) do nothing;

-- 4. News
insert into public.news (id, date, title, summary, url, published) values
  (
    '20000000-0000-4000-8000-000000000001', '2026-09',
    '{"en":"Poster accepted at IHC 2026","pt":"Pôster aceito no IHC 2026","es":"Póster aceptado en IHC 2026"}'::jsonb,
    '{"en":"Co-authored Operational Paradigms for Textual Analysis of User Feedback in HCI/UX: A Preliminary Framework accepted at IHC 2026.","pt":"Coautoria de Operational Paradigms for Textual Analysis of User Feedback in HCI/UX aceito no IHC 2026.","es":"Coautoría de Operational Paradigms for Textual Analysis of User Feedback in HCI/UX aceptado en IHC 2026."}'::jsonb,
    '/research', true
  ),
  (
    '20000000-0000-4000-8000-000000000002', '2026-07',
    '{"en":"Peer-reviewed Multi-Agent RAG paper published in REIC / SBC","pt":"Artigo revisado por pares sobre Multi-Agent RAG publicado na REIC / SBC","es":"Artículo revisado por pares sobre Multi-Agent RAG publicado en REIC / SBC"}'::jsonb,
    '{"en":"Published extended abstract detailing our 7-agent LangChain/LangGraph RAG architecture achieving 100% query-complexity classification and 85.5% routing accuracy.","pt":"Resumo estendido detalhando nossa arquitetura RAG de 7 agentes em LangChain/LangGraph com 100% de classificação de complexidade e 85,5% de acurácia de roteamento.","es":"Resumen extendido detallando nuestra arquitectura RAG de 7 agentes en LangChain/LangGraph con 100% de clasificación de complejidad y 85,5% de precisión de enrutamiento."}'::jsonb,
    'https://doi.org/10.5753/reic.2026.7184', true
  ),
  (
    '20000000-0000-4000-8000-000000000003', '2026-06',
    '{"en":"Graduated in Information Systems (UFC) & completed exchange at Universidad de Cádiz","pt":"Graduação em Sistemas de Informação (UFC) e intercâmbio na Universidad de Cádiz","es":"Graduado en Sistemas de Información (UFC) e intercambio en la Universidad de Cádiz"}'::jsonb,
    '{"en":"Completed B.S. with 8.5/10.0 GPA and 10.0/10.0 summa cum laude thesis on Product Operations maturity across 9 international practitioners.","pt":"Concluí o bacharelado com IRA 8,5/10,0 e TCC nota 10,0/10,0 com distinção sobre maturidade de Product Operations com 9 profissionais internacionais.","es":"Finalicé la licenciatura con promedio 8,5/10,0 y tesis 10,0/10,0 con distinción sobre madurez de Product Operations con 9 profesionales internacionales."}'::jsonb,
    'https://repositorio.ufc.br/handle/riufc/85966', true
  ),
  (
    '20000000-0000-4000-8000-000000000004', '2026-05',
    '{"en":"Earned SIELE Global Spanish (B2) & TOEFL iBT English (B2) certifications","pt":"Certificações SIELE Global Espanhol (B2) e TOEFL iBT Inglês (B2)","es":"Certificaciones SIELE Global Español (B2) y TOEFL iBT Inglés (B2)"}'::jsonb,
    '{"en":"Completed international language proficiency certifications (SIELE 809/1000 and TOEFL iBT 80/120) supporting trilingual collaboration across EN, PT, and ES.","pt":"Concluí certificações internacionais de proficiência (SIELE 809/1000 e TOEFL iBT 80/120) para atuação trilíngue em EN, PT e ES.","es":"Completé certificaciones internacionales de idiomas (SIELE 809/1000 y TOEFL iBT 80/120) para colaboración trilingüe en EN, PT y ES."}'::jsonb,
    '/cv', true
  ),
  (
    '20000000-0000-4000-8000-000000000005', '2025-10',
    '{"en":"Won WESAAC 2025 Best Poster Award & shipped LIA corporate pilot","pt":"Prêmio de Melhor Pôster no WESAAC 2025 e piloto corporativo da LIA","es":"Premio al Mejor Póster en WESAAC 2025 y piloto corporativo de LIA"}'::jsonb,
    '{"en":"Recognized at WESAAC 2025 for Multi-Agent RAG research while deploying LIA real-time Gemini Live voice sales simulator pilot with Focus Distribuidora.","pt":"Reconhecido no WESAAC 2025 pela pesquisa em Multi-Agent RAG enquanto lançávamos o piloto corporativo da LIA com IA de voz em tempo real na Focus Distribuidora.","es":"Reconocido en WESAAC 2025 por la investigación en Multi-Agent RAG mientras lanzábamos el piloto corporativo de LIA con IA de voz en tiempo real en Focus Distribuidora."}'::jsonb,
    '/projects', true
  )
on conflict (id) do nothing;

-- 5. Publications
insert into public.publications (id, venue, year, title, summary, doi_or_url, link_label, badge, display_order, published) values
  (
    '30000000-0000-4000-8000-000000000001', 'IHC 2026 · Poster', '2026',
    '{"en":"Operational Paradigms for Textual Analysis of User Feedback in HCI/UX: A Preliminary Framework"}'::jsonb,
    '{"en":"Conceptual framework comparing four operational paradigms for user feedback analysis — manual coding, supervised ML, zero-shot LLMs, and structured AI-assisted workflows — across cost, scalability, hermeneutic depth, and reproducibility.","pt":"Framework conceitual comparando quatro paradigmas operacionais para análise de feedback de usuários — manual, ML supervisionado, LLMs zero-shot e workflows estruturados assistidos por IA.","es":"Marco conceptual que compara cuatro paradigmas operativos para el análisis de feedback de usuarios — manual, ML supervisado, LLMs zero-shot y flujos estructurados asistidos por IA."}'::jsonb,
    '/research', null, null, 1, true
  ),
  (
    '30000000-0000-4000-8000-000000000002', 'REIC / SBC · Extended Abstract', '2026',
    '{"en":"Implementação de um Workflow Multiagentes para Recuperação de Informação Organizacional"}'::jsonb,
    '{"en":"Seven-agent LangChain/LangGraph RAG architecture achieving 100% query-complexity classification and 85.5% routing accuracy. Related research won WESAAC 2025 Best Poster Award and informed production App Store feedback triage at ABC Fitness Evo.","pt":"Arquitetura RAG com sete agentes em LangChain/LangGraph atingindo 100% na classificação de complexidade e 85,5% de acurácia de roteamento. Pesquisa premiada no WESAAC 2025 e aplicada em produção na ABC Fitness Evo.","es":"Arquitectura RAG de siete agentes en LangChain/LangGraph logrando 100% de clasificación de complejidad y 85,5% de precisión de enrutamiento. Investigación premiada en WESAAC 2025 y aplicada en producción en ABC Fitness Evo."}'::jsonb,
    'https://doi.org/10.5753/reic.2026.7184',
    '{"en":"DOI: 10.5753/reic.2026.7184"}'::jsonb,
    '{"en":"WESAAC 2025 Best Poster","pt":"Melhor Pôster WESAAC 2025","es":"Mejor Póster WESAAC 2025"}'::jsonb,
    2, true
  ),
  (
    '30000000-0000-4000-8000-000000000003', 'UFC · Undergraduate Thesis', '2026',
    '{"en":"Estruturação de Product OPS em empresas de software: um estudo exploratório sobre práticas e valor percebido"}'::jsonb,
    '{"en":"Qualitative exploratory study across 9 international software practitioners (BR, US, DK, MX, SG) grounded in Organizational Ambidexterity; systematizes 6 operational archetypes and 3 structural models. Graded 10.0/10.0 with distinction.","pt":"Estudo exploratório qualitativo com 9 profissionais internacionais de software (BR, US, DK, MX, SG) fundamentado em Ambidestria Organizacional; sistematiza 6 arquétipos operacionais e 3 modelos estruturais. Nota 10,0/10,0 com distinção.","es":"Estudio exploratorio cualitativo con 9 profesionales internacionales de software (BR, US, DK, MX, SG) basado en Ambidestreza Organizacional; sistematiza 6 arquetipos operativos y 3 modelos estructurales. Nota 10,0/10,0 con distinción."}'::jsonb,
    'https://repositorio.ufc.br/handle/riufc/85966',
    '{"en":"RIUFC Repository","pt":"Repositório RIUFC","es":"Repositorio RIUFC"}'::jsonb,
    '{"en":"10.0 / 10.0 Summa Cum Laude","pt":"10,0 / 10,0 Summa Cum Laude","es":"10,0 / 10,0 Summa Cum Laude"}'::jsonb,
    3, true
  )
on conflict (id) do nothing;

-- 6. Projects
insert into public.projects (id, category, title, summary, tech_stack, url, featured, display_order, published) values
  (
    '40000000-0000-4000-8000-000000000001',
    '{"en":"AI Product","pt":"Produto de IA","es":"Producto de IA"}'::jsonb,
    '{"en":"LIA — Real-Time Voice AI Sales Simulator","pt":"LIA — Simulador de Vendas com IA de Voz em Tempo Real","es":"LIA — Simulador de Ventas con IA de Voz en Tiempo Real"}'::jsonb,
    '{"en":"End-to-end B2B negotiation simulator integrating Gemini Live via WebSockets, a 7-stage scenario compiler, and asynchronous SPIN Selling evaluation via idempotent Supabase RPCs. Shipped corporate pilot with Focus Distribuidora (10+ reps).","pt":"Simulador B2B de negociação integrando Gemini Live via WebSockets, compilador de cenários em 7 estágios e avaliação assíncrona SPIN Selling com RPCs idempotentes no Supabase.","es":"Simulador B2B de negociación integrando Gemini Live vía WebSockets, compilador de escenarios en 7 etapas y evaluación asíncrona SPIN Selling con RPCs idempotentes en Supabase."}'::jsonb,
    array['Next.js','TypeScript','Supabase','Gemini Live','Docker'], '/projects', true, 1, true
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    '{"en":"AI & Research","pt":"IA e Pesquisa","es":"IA e Investigación"}'::jsonb,
    '{"en":"Multi-Agent RAG Feedback Intelligence","pt":"Inteligência de Feedback com Multi-Agent RAG","es":"Inteligencia de Feedback con Multi-Agent RAG"}'::jsonb,
    '{"en":"Applied multi-agent RAG workflow to App Store review triage across thousands of reviews — cutting weekly PM analysis time by 80% and contributing to app rating recovery from 2.0 to 4.8 stars (+12% CSAT).","pt":"Workflow Multi-Agent RAG aplicado à triagem de milhares de reviews na App Store — reduzindo em 80% o tempo semanal de análise dos PMs e contribuindo para a recuperação da nota de 2,0 para 4,8 estrelas (+12% CSAT).","es":"Flujo Multi-Agent RAG aplicado a la clasificación de miles de reseñas en App Store — reduciendo en 80% el tiempo semanal de análisis de PMs (+12% CSAT)."}'::jsonb,
    array['Python','LangChain','LangGraph','Multi-Agent RAG'], 'https://github.com/GuirraMoretti/rag-knowledge-managment', true, 2, true
  ),
  (
    '40000000-0000-4000-8000-000000000003',
    '{"en":"AI & Data","pt":"IA e Dados","es":"IA y Datos"}'::jsonb,
    '{"en":"AI Product Usage Intelligence (Slack Agent)","pt":"Inteligência de Uso de Produto (Agente Slack)","es":"Inteligencia de Uso de Producto (Agente Slack)"}'::jsonb,
    '{"en":"Self-service conversational Slack agent over SQL Server / Azure Synapse with intent routing, governed catalogs, read-only SQL validation, and bilingual product/revenue insights ready for AWS ECS Fargate.","pt":"Agente conversacional no Slack sobre SQL Server / Azure Synapse com roteamento de intenção, catálogos governados, validação SQL read-only e insights bilíngues prontos para AWS ECS Fargate.","es":"Agente conversacional en Slack sobre SQL Server / Azure Synapse con enrutamiento de intención, catálogos gobernados y validación SQL de solo lectura."}'::jsonb,
    array['Python 3.12','SQL Server','Slack API','AWS ECS'], '/projects', true, 3, true
  ),
  (
    '40000000-0000-4000-8000-000000000004',
    '{"en":"Product Ops","pt":"Product Ops","es":"Product Ops"}'::jsonb,
    '{"en":"Product Pipeline Report & Delivery Visibility","pt":"Product Pipeline Report e Visibilidade de Entrega","es":"Product Pipeline Report y Visibilidad de Entrega"}'::jsonb,
    '{"en":"Internal ASP.NET Core MVC & Power BI visibility layer integrating Azure DevOps REST API/WIQL and SQLite snapshots to track WIP, throughput, aging, and roadmap execution across 13 squads (40% to 95% Q1 planned delivery).","pt":"Camada interna de visibilidade em ASP.NET Core MVC e Power BI integrando Azure DevOps API/WIQL e snapshots SQLite em 13 squads (40% para 95% de entrega planejada).","es":"Capa interna de visibilidad en ASP.NET Core MVC y Power BI integrando Azure DevOps API/WIQL y snapshots SQLite en 13 squads (40% a 95% entrega planificada)."}'::jsonb,
    array['ASP.NET Core','Azure DevOps WIQL','Power BI','SQLite'], '/projects', true, 4, true
  ),
  (
    '40000000-0000-4000-8000-000000000005',
    '{"en":"AI & Data","pt":"IA e Dados","es":"IA y Datos"}'::jsonb,
    '{"en":"NYC Datacenter Site Selection (16.6M+ Records)","pt":"Seleção de Site para Datacenter em NYC (16,6M+ Registros)","es":"Selección de Sitio para Datacenter en NYC (16,6M+ Registros)"}'::jsonb,
    '{"en":"Geospatial risk analysis over 16.6M+ NYC 311 service requests combining infrastructure risk categories, seasonality, weighted stability scoring, and KMeans clustering.","pt":"Análise geoespacial de risco em mais de 16,6M de chamados NYC 311 com índice ponderado de estabilidade e clustering KMeans.","es":"Análisis geoespacial de riesgo sobre más de 16,6M de solicitudes NYC 311 con índice ponderado de estabilidad y clustering KMeans."}'::jsonb,
    array['Python','pandas','scikit-learn','Folium','Plotly'], 'https://github.com/GuirraMoretti/mineracao-final', true, 5, true
  ),
  (
    '40000000-0000-4000-8000-000000000006',
    '{"en":"Product Ops","pt":"Product Ops","es":"Product Ops"}'::jsonb,
    '{"en":"Automatic Pix (Pix Automático) Diagnostics BI","pt":"Diagnóstico Analítico de Pix Automático","es":"Diagnóstico Analítico de Pix Automático"}'::jsonb,
    '{"en":"Modeled recurring payment analytics across 3 transaction streams with cross-bank payer/payee failure diagnostics.","pt":"Modelagem analítica de pagamentos recorrentes em 3 fluxos transacionais com diagnóstico de falhas entre instituições.","es":"Modelado analítico de pagos recurrentes en 3 flujos transaccionales con diagnóstico de fallas entre bancos."}'::jsonb,
    array['SQL','Power BI','Fintech Analytics'], '/projects', false, 6, true
  ),
  (
    '40000000-0000-4000-8000-000000000007',
    '{"en":"Open Source","pt":"Código Aberto","es":"Código Abierto"}'::jsonb,
    '{"en":"Obsidian Second Brain & Research Ops Tooling","pt":"Obsidian Second Brain e Ferramentas de Research Ops","es":"Obsidian Second Brain y Herramientas de Research Ops"}'::jsonb,
    '{"en":"Open-source Python and workflow repositories for personal knowledge management, research operations, and MALTU feedback classification.","pt":"Repositórios open-source em Python e automação para gestão de conhecimento pessoal, research ops e classificação de feedback com MALTU.","es":"Repositorios open-source en Python y automatización para gestión del conocimiento personal, research ops y clasificación de feedback con MALTU."}'::jsonb,
    array['Python','Obsidian','LLM Workflows'], 'https://github.com/GuirraMoretti/obsidian-second-brain', false, 7, true
  )
on conflict (id) do nothing;

-- 7. Experiences
insert into public.experiences (id, role, organization, location, period, summary, highlights, display_order, published) values
  (
    '50000000-0000-4000-8000-000000000001',
    '{"en":"Associate Product Operations","pt":"Analista de Product Operations","es":"Analista de Product Operations"}'::jsonb,
    'ABC Fitness Evo',
    '{"en":"Remote · LATAM","pt":"Remoto · LATAM","es":"Remoto · LATAM"}'::jsonb,
    '{"en":"Jun 2024 – Present","pt":"Jun 2024 – Atual","es":"Jun 2024 – Actualidad"}'::jsonb,
    '{"en":"Multi-country SaaS platform serving 8,500+ fitness businesses across 18+ countries, spanning 13 squads and 5 Product Owners.","pt":"Plataforma SaaS multi-país atendendo 8.500+ empresas fitness em 18+ países, atuando com 13 squads e 5 Product Owners.","es":"Plataforma SaaS multipaís que atiende a más de 8.500 negocios fitness en 18+ países, abarcando 13 squads y 5 Product Owners."}'::jsonb,
    '[
      {"en":"Helped lift Q1 planned delivery achievement from 40% to 95% via Azure DevOps / Power BI visibility dashboards and delivery cadences.","pt":"Ajudou a elevar a entrega planejada do Q1 de 40% para 95% com dashboards Azure DevOps / Power BI e cadências de entrega.","es":"Ayudó a elevar la entrega planificada del Q1 del 40% al 95% mediante dashboards Azure DevOps / Power BI."},
      {"en":"Engineered Multi-Agent RAG feedback intelligence for App Store reviews: 80% faster weekly analysis, rating recovery from 2.0 to 4.8, and +12% CSAT.","pt":"Desenvolveu workflow Multi-Agent RAG para reviews da App Store: 80% menos tempo semanal de análise, nota de 2,0 para 4,8 e +12% CSAT.","es":"Desarrolló flujo Multi-Agent RAG para reseñas en App Store: 80% menos tiempo semanal, calificación de 2,0 a 4,8 y +12% CSAT."},
      {"en":"Co-led migration to Jira across 12 squads, built Slack AI product analytics agent, ASP.NET Core Product Pipeline Report, and Automatic Pix diagnostics.","pt":"Coliderou migração para Jira em 12 squads, construiu agente Slack de analytics com IA, Product Pipeline Report e diagnóstico de Pix Automático.","es":"Colideró migración a Jira en 12 squads, construyó agente Slack con IA, Product Pipeline Report y diagnóstico de Pix Automático."}
    ]'::jsonb,
    1, true
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    '{"en":"Product Engineer (Founding Team)","pt":"Product Engineer (Time Fundador)","es":"Product Engineer (Equipo Fundador)"}'::jsonb,
    'LIA (Learning Interactive Action)',
    '{"en":"Remote","pt":"Remoto","es":"Remoto"}'::jsonb,
    '{"en":"2025 – Present","pt":"2025 – Atual","es":"2025 – Actualidad"}'::jsonb,
    '{"en":"Early-stage B2B AI SaaS delivering real-time conversational negotiation and sales simulation training.","pt":"SaaS B2B de IA em estágio inicial focado em simulações conversacionais de negociação e vendas em tempo real.","es":"SaaS B2B de IA en etapa temprana para simulaciones conversacionales de negociación y ventas en tiempo real."}'::jsonb,
    '[
      {"en":"Architected real-time Gemini Live voice simulation engine via WebSockets with VAD, echo cancellation, and 7-stage scenario compiler.","pt":"Arquitetou motor de simulação de voz em tempo real com Gemini Live via WebSockets, VAD e compilador de cenários em 7 estágios.","es":"Arquitectó motor de simulación de voz con Gemini Live vía WebSockets, VAD y compilador de escenarios en 7 etapas."},
      {"en":"Shipped Next.js + Supabase + Docker/Traefik platform and corporate pilot with Focus Distribuidora for 10+ B2B sales reps.","pt":"Entregou plataforma full-stack Next.js + Supabase + Docker/Traefik e piloto corporativo na Focus Distribuidora.","es":"Desplegó plataforma Next.js + Supabase + Docker/Traefik y piloto corporativo en Focus Distribuidora."}
    ]'::jsonb,
    2, true
  ),
  (
    '50000000-0000-4000-8000-000000000003',
    '{"en":"Innovation Project Leader","pt":"Líder de Projetos de Inovação","es":"Líder de Proyectos de Innovación"}'::jsonb,
    'Centro de Inovação UFC (INOVE)',
    '{"en":"Quixadá, Brazil","pt":"Quixadá, CE","es":"Quixadá, Brasil"}'::jsonb,
    '{"en":"Sep 2024 – Sep 2025","pt":"Set 2024 – Set 2025","es":"Sep 2024 – Sep 2025"}'::jsonb,
    '{"en":"University entrepreneurship and regional innovation governance committee (ELI Sebrae Quixadá Triple Helix).","pt":"Empreendedorismo universitário e governança regional de inovação no comitê Hélice Tríplice ELI Sebrae Quixadá.","es":"Emprendimiento universitario y gobernanza regional de innovación en el comité Triple Hélice ELI Sebrae Quixadá."}'::jsonb,
    '[
      {"en":"Mentored 20+ early-stage academic tech startups through Lean Startup and Business Model Canvas validation.","pt":"Mentorou 20+ startups acadêmicas utilizando Lean Startup e Business Model Canvas.","es":"Mentorizó más de 20 startups académicas mediante Lean Startup y Business Model Canvas."}
    ]'::jsonb,
    3, true
  ),
  (
    '50000000-0000-4000-8000-000000000004',
    '{"en":"Product Manager","pt":"Product Manager","es":"Product Manager"}'::jsonb,
    'Petwalk',
    '{"en":"Remote","pt":"Remoto","es":"Remoto"}'::jsonb,
    '{"en":"May 2023 – Jan 2024","pt":"Mai 2023 – Jan 2024","es":"May 2023 – Ene 2024"}'::jsonb,
    '{"en":"Early-stage consumer startup recognized twice in the Empreende UFC acceleration program.","pt":"Startup em estágio inicial premiada duas vezes no programa de aceleração Empreende UFC.","es":"Startup temprana premiada dos veces en el programa de aceleración Empreende UFC."}'::jsonb,
    '[
      {"en":"Led 30+ customer discovery interviews, MVP launch, and OKR/Scrum routines, contributing to +10% post-launch DAU.","pt":"Conduziu 30+ entrevistas de discovery, lançamento do MVP e rotinas Scrum/OKR (+10% DAU).","es":"Lideró más de 30 entrevistas de discovery, lanzamiento del MVP y rutinas Scrum/OKR (+10% DAU)."}
    ]'::jsonb,
    4, true
  )
on conflict (id) do nothing;

-- 8. Education
insert into public.education (id, degree, institution, period, details, display_order, published) values
  (
    '60000000-0000-4000-8000-000000000001',
    '{"en":"B.S. in Information Systems","pt":"Bacharelado em Sistemas de Informação","es":"Licenciatura en Sistemas de Información"}'::jsonb,
    'Universidade Federal do Ceará (UFC) & Universidad de Cádiz (Spain)',
    '2022 – 2026',
    '{"en":"GPA 8.5/10.0 · Summa Cum Laude thesis (10.0/10.0) · Selected for international exchange at Universidad de Cádiz (Spain) with <1% scholarship acceptance rate.","pt":"IRA 8,5/10,0 · TCC Summa Cum Laude (10,0/10,0) · Intercâmbio na Universidad de Cádiz (Espanha) com bolsa (<1% de aprovação).","es":"Promedio 8,5/10,0 · Tesis Summa Cum Laude (10,0/10,0) · Intercambio en Universidad de Cádiz (España) con beca (<1% de aceptación)."}'::jsonb,
    1, true
  )
on conflict (id) do nothing;

-- 9. Certifications
insert into public.certifications (id, name, issuer, year, display_order, published) values
  ('70000000-0000-4000-8000-000000000001', '{"en":"SIELE Global — Spanish Language Certificate (Level B2, 809/1000)","pt":"SIELE Global — Certificado de Espanhol (Nível B2, 809/1000)","es":"SIELE Global — Certificado de Español (Nivel B2, 809/1000)"}'::jsonb, 'SIELE / Instituto Cervantes', '2026', 1, true),
  ('70000000-0000-4000-8000-000000000002', '{"en":"TOEFL iBT — English Language Certificate (Level B2, 80/120)","pt":"TOEFL iBT — Certificado de Inglês (Nível B2, 80/120)","es":"TOEFL iBT — Certificado de Inglés (Nivel B2, 80/120)"}'::jsonb, 'ETS', '2026', 2, true),
  ('70000000-0000-4000-8000-000000000003', '{"en":"AWS Academy Graduate — Cloud Foundations"}'::jsonb, 'Amazon Web Services', '2025', 3, true),
  ('70000000-0000-4000-8000-000000000004', '{"en":"Fundamentals of Deep Learning"}'::jsonb, 'NVIDIA Deep Learning Institute', '2025', 4, true),
  ('70000000-0000-4000-8000-000000000005', '{"en":"Agile Management, Innovation & Entrepreneurship","pt":"Gestão Ágil, Inovação e Empreendedorismo","es":"Gestión Ágil, Innovación y Emprendimiento"}'::jsonb, 'B3', '2024', 5, true)
on conflict (id) do nothing;

-- 10. Languages & Skill Groups
insert into public.languages (id, name, level, display_order) values
  ('80000000-0000-4000-8000-000000000001', '{"en":"Portuguese","pt":"Português","es":"Portugués"}'::jsonb, '{"en":"Native","pt":"Nativo","es":"Nativo"}'::jsonb, 1),
  ('80000000-0000-4000-8000-000000000002', '{"en":"English","pt":"Inglês","es":"Inglés"}'::jsonb, '{"en":"B2 Certified (TOEFL iBT 80/120)","pt":"B2 Certificado (TOEFL iBT 80/120)","es":"B2 Certificado (TOEFL iBT 80/120)"}'::jsonb, 2),
  ('80000000-0000-4000-8000-000000000003', '{"en":"Spanish","pt":"Espanhol","es":"Español"}'::jsonb, '{"en":"B2 Certified (SIELE Global 809/1000)","pt":"B2 Certificado (SIELE Global 809/1000)","es":"B2 Certificado (SIELE Global 809/1000)"}'::jsonb, 3)
on conflict (id) do nothing;

insert into public.skill_groups (id, category, items, display_order) values
  ('90000000-0000-4000-8000-000000000001', '{"en":"Product Operations & Delivery","pt":"Product Operations e Entrega","es":"Product Operations y Entrega"}'::jsonb, array['Operating Cadence','Launch Readiness','WIP & Cycle Time','Jira & Azure DevOps','Confluence Knowledge Hubs','Discovery & Roadmaps'], 1),
  ('90000000-0000-4000-8000-000000000002', '{"en":"Product Analytics & Data","pt":"Product Analytics e Dados","es":"Product Analytics y Datos"}'::jsonb, array['SQL / SQL Server / Synapse','Power BI','GA4 & Funnel Analysis','Clarity & Hotjar','Python (pandas, scikit-learn)'], 2),
  ('90000000-0000-4000-8000-000000000003', '{"en":"AI & Workflow Automation","pt":"IA e Automação de Workflows","es":"IA y Automatización de Workflows"}'::jsonb, array['Multi-Agent RAG','LangChain / LangGraph','Gemini Live (Voice AI)','n8n & REST APIs','Slack AI Agents','Safe SQL Generation'], 3),
  ('90000000-0000-4000-8000-000000000004', '{"en":"Full-Stack & Infrastructure","pt":"Full-Stack e Infraestrutura","es":"Full-Stack e Infraestructura"}'::jsonb, array['Next.js (App Router)','TypeScript & Tailwind CSS','Supabase (PostgreSQL & RLS)','ASP.NET Core MVC','Docker & CI/CD'], 4)
on conflict (id) do nothing;

-- 11. Notes
insert into public.notes (id, slug, date, topic, title, excerpt, body, published) values
  (
    'a0000000-0000-4000-8000-000000000001',
    'product-ops-maturity-and-ambidexterity',
    '2026-08',
    '{"en":"Product Ops","pt":"Product Ops","es":"Product Ops"}'::jsonb,
    '{"en":"Why Product Operations Is an Organizational Capability, Not Admin Support","pt":"Por que Product Operations é uma Capacidade Organizacional, e não Suporte Administrativo","es":"Por qué Product Operations es una Capacidad Organizacional y no Soporte Administrativo"}'::jsonb,
    '{"en":"Key takeaways from interviewing 9 international practitioners on how Product Ops balances exploration and execution in scaling software teams.","pt":"Principais lições de entrevistas com 9 profissionais internacionais sobre como Product Ops equilibra exploração e execução.","es":"Conclusiones clave tras entrevistar a 9 profesionales internacionales sobre cómo Product Ops equilibra exploración y ejecución."}'::jsonb,
    '{"en":"When software teams scale past a handful of squads, the bottleneck rarely starts in code — it starts in coordination, fragmented feedback loops, and inconsistent delivery signals.\n\nAcross my undergraduate thesis interviews with 9 practitioners across Brazil, the US, Denmark, Mexico, and Singapore, one pattern stood out: mature Product Ops teams protect product and engineering bandwidth by turning recurring operational friction into reusable systems.\n\nGrounded in Organizational Ambidexterity, effective Product Ops bridges exploitation (reliable delivery cadences, clean tooling, predictable metrics) with exploration (fast user feedback synthesis and experimentation velocity).","pt":"Quando times de software crescem além de alguns squads, o gargalo raramente começa no código — ele começa na coordenação, em ciclos de feedback fragmentados e em sinais inconsistentes de entrega.\n\nNas entrevistas do meu TCC com 9 profissionais do Brasil, EUA, Dinamarca, México e Singapura, um padrão ficou claro: times maduros de Product Ops protegem a largura de banda de produto e engenharia transformando atritos recorrentes em sistemas reutilizáveis.\n\nSob a lente da Ambidestria Organizacional, Product Ops conecta exploração com execução consistente.","es":"Cuando los equipos de software escalan más allá de unos pocos squads, el cuello de botella rara vez comienza en el código: comienza en la coordinación y los ciclos de feedback fragmentados.\n\nEn las entrevistas de mi tesis con 9 profesionales internacionales destacó un patrón claro: los equipos maduros de Product Ops protegen el foco de producto e ingeniería convirtiendo la fricción recurrente en sistemas reutilizables."}'::jsonb,
    true
  ),
  (
    'a0000000-0000-4000-8000-000000000002',
    'from-multi-agent-rag-paper-to-production-feedback',
    '2026-07',
    '{"en":"Agentic AI","pt":"IA Agêntica","es":"IA Agéntica"}'::jsonb,
    '{"en":"From Multi-Agent RAG Research to Production App Store Feedback Triage","pt":"Da Pesquisa em Multi-Agent RAG à Triagem de Feedback em Produção","es":"De la Investigación en Multi-Agent RAG al Análisis de Feedback en Producción"}'::jsonb,
    '{"en":"How separating planning, routing, retrieval, and validation turns noisy user reviews into high-trust product signals.","pt":"Como separar planejamento, roteamento, recuperação e validação transforma reviews ruidosos em sinais confiáveis de produto.","es":"Cómo separar planificación, enrutamiento, recuperación y validación convierte reseñas ruidosas en señales confiables de producto."}'::jsonb,
    '{"en":"Single-prompt LLM summarization breaks down quickly when facing thousands of noisy user reviews or heterogeneous institutional documents.\n\nIn our REIC/SBC study, decomposing the workflow into specialized agents — Planner, Router, Librarian, Extractor, Validator, StepDefiner, and Editor — made errors inspectable and measurable (100% complexity classification by the Planner and 85.5% routing accuracy).\n\nBringing the same structured workflow discipline into production at ABC Fitness Evo cut weekly PM review triage time by 80% and helped close the loop between customer complaints and roadmap execution.","pt":"Resumos com prompt único degradam rapidamente diante de milhares de reviews ruidosos ou documentos organizacionais heterogêneos.\n\nEm nosso estudo na REIC/SBC, decompor o fluxo em agentes especializados tornou os erros inspecionáveis e mensuráveis.\n\nLevar essa mesma disciplina para produção na ABC Fitness Evo reduziu em 80% o tempo semanal de triagem dos PMs.","es":"Los resúmenes con un solo prompt se degradan rápido ante miles de reseñas ruidosas.\n\nEn nuestro estudio en REIC/SBC, descomponer el flujo en agentes especializados hizo que los errores fueran auditables y medibles.\n\nAplicar esa misma disciplina en producción en ABC Fitness Evo redujo en un 80% el tiempo semanal de análisis de PMs."}'::jsonb,
    true
  )
on conflict (id) do nothing;
