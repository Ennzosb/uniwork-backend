--
-- PostgreSQL database dump
--

\restrict aTMQYuoiQVE7t5uq0WwUg2MVdml3srH4ozAuqsSjHZa02GGJSJobSKlvjrgqbGD

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_applications_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_applications_status AS ENUM (
    'sent',
    'reviewing',
    'interview',
    'rejected',
    'accepted',
    'closed'
);


ALTER TYPE public.enum_applications_status OWNER TO postgres;

--
-- Name: enum_job_offers_category; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_job_offers_category AS ENUM (
    'flexible',
    'internship'
);


ALTER TYPE public.enum_job_offers_category OWNER TO postgres;

--
-- Name: enum_job_offers_modality; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_job_offers_modality AS ENUM (
    'presential',
    'remote',
    'hybrid'
);


ALTER TYPE public.enum_job_offers_modality OWNER TO postgres;

--
-- Name: enum_job_offers_schedule; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_job_offers_schedule AS ENUM (
    'full-time',
    'part-time'
);


ALTER TYPE public.enum_job_offers_schedule OWNER TO postgres;

--
-- Name: enum_notifications_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_notifications_type AS ENUM (
    'new_offer',
    'application_update',
    'system'
);


ALTER TYPE public.enum_notifications_type OWNER TO postgres;

--
-- Name: enum_reports_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_reports_status AS ENUM (
    'pending',
    'resolved',
    'dismissed'
);


ALTER TYPE public.enum_reports_status OWNER TO postgres;

--
-- Name: enum_reports_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_reports_type AS ENUM (
    'offer',
    'user'
);


ALTER TYPE public.enum_reports_type OWNER TO postgres;

--
-- Name: enum_student_profiles_availability; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_student_profiles_availability AS ENUM (
    'morning',
    'afternoon',
    'night',
    'full-time',
    'part-time'
);


ALTER TYPE public.enum_student_profiles_availability OWNER TO postgres;

--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_users_role AS ENUM (
    'student',
    'company',
    'admin'
);


ALTER TYPE public.enum_users_role OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.applications (
    id integer NOT NULL,
    "studentId" integer NOT NULL,
    "jobOfferId" integer NOT NULL,
    status public.enum_applications_status DEFAULT 'sent'::public.enum_applications_status,
    "coverLetter" text,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.applications OWNER TO postgres;

--
-- Name: applications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.applications_id_seq OWNER TO postgres;

--
-- Name: applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.applications_id_seq OWNED BY public.applications.id;


--
-- Name: company_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_profiles (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    "companyName" character varying(255) NOT NULL,
    description text,
    industry character varying(255),
    city character varying(255),
    website character varying(255),
    "contactEmail" character varying(255),
    "logoPath" character varying(255),
    "isVerified" boolean DEFAULT false,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.company_profiles OWNER TO postgres;

--
-- Name: company_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.company_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.company_profiles_id_seq OWNER TO postgres;

--
-- Name: company_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.company_profiles_id_seq OWNED BY public.company_profiles.id;


--
-- Name: job_offers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_offers (
    id integer NOT NULL,
    "companyId" integer NOT NULL,
    title character varying(255) NOT NULL,
    description text NOT NULL,
    city character varying(255),
    modality public.enum_job_offers_modality NOT NULL,
    schedule public.enum_job_offers_schedule NOT NULL,
    salary character varying(255),
    category public.enum_job_offers_category NOT NULL,
    tags character varying(255)[] DEFAULT (ARRAY[]::character varying[])::character varying(255)[],
    "acceptsNoExperience" boolean DEFAULT false,
    "acceptsStudents" boolean DEFAULT true,
    "isActive" boolean DEFAULT true,
    "isFeatured" boolean DEFAULT false,
    "expiresAt" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.job_offers OWNER TO postgres;

--
-- Name: job_offers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_offers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_offers_id_seq OWNER TO postgres;

--
-- Name: job_offers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_offers_id_seq OWNED BY public.job_offers.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    type public.enum_notifications_type NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    "isRead" boolean DEFAULT false,
    "relatedId" integer,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reports (
    id integer NOT NULL,
    "reportedBy" integer NOT NULL,
    type public.enum_reports_type NOT NULL,
    "targetId" integer NOT NULL,
    reason text NOT NULL,
    status public.enum_reports_status DEFAULT 'pending'::public.enum_reports_status,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.reports OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reports_id_seq OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reports_id_seq OWNED BY public.reports.id;


--
-- Name: saved_offers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.saved_offers (
    id integer NOT NULL,
    "studentId" integer NOT NULL,
    "jobOfferId" integer NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.saved_offers OWNER TO postgres;

--
-- Name: saved_offers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.saved_offers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.saved_offers_id_seq OWNER TO postgres;

--
-- Name: saved_offers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.saved_offers_id_seq OWNED BY public.saved_offers.id;


--
-- Name: student_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.student_profiles (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255) NOT NULL,
    bio text,
    institution character varying(255),
    career character varying(255),
    "studyYear" integer,
    city character varying(255),
    availability public.enum_student_profiles_availability,
    "cvFileName" character varying(255),
    "cvPath" character varying(255),
    "avatarPath" character varying(255),
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.student_profiles OWNER TO postgres;

--
-- Name: student_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.student_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.student_profiles_id_seq OWNER TO postgres;

--
-- Name: student_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.student_profiles_id_seq OWNED BY public.student_profiles.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    role public.enum_users_role NOT NULL,
    "isActive" boolean DEFAULT true,
    "isVerified" boolean DEFAULT false,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "tokenVersion" integer DEFAULT 0
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: applications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.applications ALTER COLUMN id SET DEFAULT nextval('public.applications_id_seq'::regclass);


--
-- Name: company_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_profiles ALTER COLUMN id SET DEFAULT nextval('public.company_profiles_id_seq'::regclass);


--
-- Name: job_offers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_offers ALTER COLUMN id SET DEFAULT nextval('public.job_offers_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: reports id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports ALTER COLUMN id SET DEFAULT nextval('public.reports_id_seq'::regclass);


--
-- Name: saved_offers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_offers ALTER COLUMN id SET DEFAULT nextval('public.saved_offers_id_seq'::regclass);


--
-- Name: student_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_profiles ALTER COLUMN id SET DEFAULT nextval('public.student_profiles_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.applications (id, "studentId", "jobOfferId", status, "coverLetter", "createdAt", "updatedAt") FROM stdin;
3	1	42	rejected	\N	2026-05-22 01:51:26.247-03	2026-05-22 02:11:34.854-03
7	1	89	closed	\N	2026-05-23 19:56:47.331-03	2026-05-23 19:57:36.373-03
6	1	88	closed	\N	2026-05-23 19:21:03.614-03	2026-05-23 19:58:23.908-03
8	1	67	sent	\N	2026-05-27 00:44:06.027-03	2026-05-27 00:44:06.027-03
4	1	44	rejected	\N	2026-05-22 02:18:37.298-03	2026-05-27 01:00:56.369-03
5	1	46	rejected	\N	2026-05-23 19:06:36.727-03	2026-05-27 01:01:02.441-03
9	1	53	sent	\N	2026-06-08 12:52:25.844-03	2026-06-08 12:52:25.844-03
\.


--
-- Data for Name: company_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.company_profiles (id, "userId", "companyName", description, industry, city, website, "contactEmail", "logoPath", "isVerified", "createdAt", "updatedAt") FROM stdin;
11	28	Pizzería Luna Nueva	Cadena de pizzerías con 3 locales en Rosario. Ambiente joven y dinámico.	Gastronomía	Rosario	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
12	29	Supermercado El Día	Cadena de supermercados regional con foco en el interior de Buenos Aires.	Retail	Buenos Aires	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
13	30	Cafetería Sol	Cafetería y espacio de coworking en el centro de Córdoba.	Gastronomía	Córdoba	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
14	31	DevStudio ARG	Estudio de desarrollo de software especializado en aplicaciones web y mobile.	Tecnología	Buenos Aires	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
15	32	DataMind BA	Consultora de análisis de datos e inteligencia de negocios para empresas medianas.	Data & Analytics	Buenos Aires	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
16	33	Estudio Gómez Contadores	Estudio contable con más de 20 años de trayectoria, especializado en pymes.	Contabilidad	Rosario	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
17	34	Arquitectura Verde	Estudio de arquitectura sustentable con proyectos en toda la región.	Arquitectura	Córdoba	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
18	35	Empresa de prueba	\N	\N	\N	\N	\N	\N	t	2026-05-23 19:15:04.305-03	2026-05-23 19:20:15.238-03
10	27	Depósito Logística BA	Centro de distribución y logística con operaciones 24hs en zona sur y oeste de GBA.	Logística	Buenos Aires	\N	\N	\N	t	2026-05-18 21:29:20.765352-03	2026-05-27 01:03:56.325-03
\.


--
-- Data for Name: job_offers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_offers (id, "companyId", title, description, city, modality, schedule, salary, category, tags, "acceptsNoExperience", "acceptsStudents", "isActive", "isFeatured", "expiresAt", "createdAt", "updatedAt") FROM stdin;
42	10	Repositor de Mercadería	Reposición de productos en depósito, control de stock y organización de sectores. Turno rotativo disponible.	Buenos Aires	presential	part-time	280000	flexible	{"Sin experiencia","Turno rotativo",Depósito}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
43	10	Operario de Carga y Descarga	Carga y descarga de camiones, clasificación de mercadería y uso de autoelevadores básico.	Buenos Aires	presential	full-time	380000	flexible	{"Turno fijo","Carga física"}	f	t	t	f	\N	2026-05-15 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
44	10	Auxiliar Administrativo de Logística	Gestión de remitos, seguimiento de envíos y atención a transportistas.	Buenos Aires	presential	part-time	320000	flexible	{Administrativo,"Sin experiencia",Mañana}	t	t	t	f	\N	2026-05-13 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
45	10	Armador de Pedidos	Preparación de pedidos según órdenes de trabajo, uso de lectores de código de barras.	Buenos Aires	presential	part-time	260000	flexible	{"Sin experiencia",Tarde,Depósito}	t	t	t	f	\N	2026-05-11 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
46	10	Asistente de Inventario	Control de inventario semanal, carga de datos en sistema y reportes de stock.	Buenos Aires	presential	part-time	290000	flexible	{Inventario,"Excel básico","Sin experiencia"}	t	t	t	f	\N	2026-05-08 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
47	11	Mozo/a de Salón	Atención al cliente en salón, toma de pedidos y manejo de bandeja. Excelente clima laboral.	Rosario	presential	part-time	250000	flexible	{"Atención al cliente","Fines de semana","Sin experiencia"}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
48	11	Cajero/a	Manejo de caja, cobro a clientes y cierre diario. Turno noche viernes y sábado.	Rosario	presential	part-time	270000	flexible	{Caja,Noche,"Fines de semana"}	f	t	t	f	\N	2026-05-16 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
49	11	Ayudante de Cocina	Preparación de ingredientes, limpieza de área de trabajo y apoyo al equipo de cocina.	Rosario	presential	part-time	240000	flexible	{Cocina,"Sin experiencia",Tarde-Noche}	t	t	t	f	\N	2026-05-14 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
50	11	Repartidor/a en Moto	Delivery de pedidos en zona norte de Rosario. Requiere moto propia y registro.	Rosario	presential	part-time	300000	flexible	{Delivery,"Moto propia",Propinas}	f	t	t	f	\N	2026-05-12 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
51	11	Encargado/a de Turno	Supervisión del equipo durante el turno, coordinación de pedidos y atención de reclamos.	Rosario	presential	full-time	420000	flexible	{Liderazgo,"Experiencia requerida",Noche}	f	t	t	f	\N	2026-05-10 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
52	11	Recepcionista Telefónica	Toma de pedidos por teléfono, coordinación con cocina y seguimiento de delivery.	Rosario	presential	part-time	230000	flexible	{"Atención telefónica","Sin experiencia",Tarde}	t	t	t	f	\N	2026-05-06 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
53	12	Repositor/a de Góndola	Reposición y orden de productos en góndolas, control de vencimientos y limpieza de sector.	Buenos Aires	presential	part-time	260000	flexible	{"Sin experiencia",Mañana,Repositor}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
54	12	Cajero/a Supermercado	Cobro a clientes, manejo de efectivo y tarjetas, apertura y cierre de caja.	Buenos Aires	presential	part-time	280000	flexible	{Caja,"Atención al cliente",Tarde}	f	t	t	f	\N	2026-05-15 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
55	12	Verdulero/a	Atención en sección verdulería, pesaje, orden y reposición del sector.	Buenos Aires	presential	full-time	350000	flexible	{Verdulería,"Sin experiencia",Mañana}	t	t	t	f	\N	2026-05-12 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
56	12	Auxiliar de Carnicería	Apoyo en sección carnicería, envasado, orden y atención al cliente.	Buenos Aires	presential	part-time	290000	flexible	{Carnicería,"Sin experiencia"}	t	t	t	f	\N	2026-05-09 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
57	12	Promotor/a de Productos	Promoción de productos en punto de venta, degustaciones y seguimiento de ventas.	Buenos Aires	presential	part-time	250000	flexible	{Ventas,"Sin experiencia","Fines de semana"}	t	t	t	f	\N	2026-05-07 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
58	13	Barista	Preparación de cafés de especialidad, atención al cliente y mantenimiento de la barra.	Córdoba	presential	part-time	270000	flexible	{Café,"Sin experiencia",Mañana}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
59	13	Mozo/a de Cafetería	Atención en mesas, toma de pedidos y mantenimiento del salón. Ambiente tranquilo y creativo.	Córdoba	presential	part-time	240000	flexible	{"Atención al cliente","Sin experiencia",Mañana-Tarde}	t	t	t	f	\N	2026-05-16 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
60	13	Asistente de Cocina	Preparación de sándwiches, ensaladas y productos de panadería para el menú del día.	Córdoba	presential	part-time	250000	flexible	{Cocina,"Sin experiencia",Mañana}	t	t	t	f	\N	2026-05-13 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
61	13	Community Manager Part-time	Gestión de redes sociales, diseño de contenido y respuesta a mensajes. Trabajo híbrido.	Córdoba	hybrid	part-time	300000	flexible	{"Redes sociales",Diseño,"Remoto parcial"}	t	t	t	f	\N	2026-05-11 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
62	13	Encargado/a de Turno Mañana	Apertura del local, supervisión del equipo, control de caja y coordinación con proveedores.	Córdoba	presential	full-time	400000	flexible	{Liderazgo,Mañana,"Experiencia requerida"}	f	t	t	f	\N	2026-05-08 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
63	13	Diseñador/a Gráfico Part-time	Creación de piezas visuales para menú, cartelería y redes. Trabajo mayormente remoto.	Córdoba	remote	part-time	320000	flexible	{Diseño,Remoto,"Sin experiencia"}	t	t	t	f	\N	2026-05-04 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
64	14	Desarrollador/a Frontend Junior	Desarrollo de interfaces con React y TypeScript. Trabajo en equipo ágil con sprints semanales.	Buenos Aires	hybrid	part-time	500000	internship	{React,TypeScript,Ágil}	f	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
65	14	Desarrollador/a Backend Node.js	Desarrollo de APIs REST con Node.js y Express. Base de datos PostgreSQL.	Buenos Aires	hybrid	part-time	520000	internship	{Node.js,PostgreSQL,"API REST"}	f	t	t	f	\N	2026-05-16 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
66	14	QA Tester Junior	Testing manual y automatizado de aplicaciones web. Documentación de bugs y casos de prueba.	Buenos Aires	remote	part-time	420000	internship	{Testing,QA,Remoto}	t	t	t	f	\N	2026-05-14 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
67	14	Diseñador/a UX/UI	Diseño de interfaces y experiencia de usuario. Uso de Figma y prototipado.	Buenos Aires	hybrid	part-time	460000	internship	{Figma,UX,UI}	t	t	t	t	\N	2026-05-12 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
68	14	DevOps Junior	Apoyo en infraestructura cloud, CI/CD y monitoreo de servicios.	Buenos Aires	remote	part-time	480000	internship	{DevOps,Cloud,Linux}	f	t	t	f	\N	2026-05-10 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
69	14	Desarrollador/a Mobile React Native	Desarrollo de apps móviles multiplataforma con React Native.	Buenos Aires	remote	part-time	490000	internship	{"React Native",Mobile,JavaScript}	f	t	t	f	\N	2026-05-08 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
70	14	Pasante Scrum Master	Apoyo en la coordinación de equipos ágiles, facilitación de ceremonias y seguimiento de métricas.	Buenos Aires	hybrid	full-time	440000	internship	{Scrum,Ágil,Gestión}	t	t	t	f	\N	2026-05-05 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
71	15	Analista de Datos Junior	Análisis de datasets, creación de reportes y dashboards con Power BI.	Buenos Aires	hybrid	part-time	480000	internship	{"Power BI",Excel,Análisis}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
72	15	Pasante Data Science	Desarrollo de modelos predictivos con Python y sklearn. Trabajo con datos reales de clientes.	Buenos Aires	hybrid	part-time	510000	internship	{Python,"Machine Learning",sklearn}	f	t	t	f	\N	2026-05-15 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
73	15	Analista SQL Junior	Consultas y optimización de bases de datos relacionales. Apoyo en migraciones de datos.	Buenos Aires	presential	part-time	430000	internship	{SQL,PostgreSQL,"Bases de datos"}	t	t	t	f	\N	2026-05-13 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
74	15	Pasante Business Intelligence	Construcción de cubos OLAP, ETL y reportería para clientes del sector financiero.	Buenos Aires	hybrid	full-time	500000	internship	{BI,ETL,Finanzas}	f	t	t	f	\N	2026-05-11 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
75	15	Data Engineer Junior	Diseño y mantenimiento de pipelines de datos con Python y Airflow.	Buenos Aires	remote	part-time	520000	internship	{Python,Airflow,"Data Engineering"}	f	t	t	f	\N	2026-05-08 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
76	15	Pasante Visualización de Datos	Creación de visualizaciones interactivas con Tableau y D3.js para presentaciones ejecutivas.	Buenos Aires	hybrid	part-time	420000	internship	{Tableau,D3.js,Visualización}	t	t	t	f	\N	2026-05-03 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
77	16	Pasante Contable	Apoyo en liquidación de sueldos, balances y declaraciones impositivas. Formación práctica garantizada.	Rosario	presential	part-time	380000	internship	{Contabilidad,Estudiantes,"Sin experiencia"}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
78	16	Asistente Impositivo	Carga de declaraciones juradas, seguimiento de vencimientos y atención a clientes del estudio.	Rosario	presential	part-time	360000	internship	{Impuestos,AFIP,Contabilidad}	t	t	t	f	\N	2026-05-15 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
79	16	Auxiliar de Auditoría	Apoyo en auditorías de pymes, revisión de documentación contable y elaboración de informes.	Rosario	presential	full-time	450000	internship	{Auditoría,Contabilidad,Excel}	f	t	t	f	\N	2026-05-12 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
80	16	Pasante Liquidación de Sueldos	Liquidación de haberes, cargas sociales y gestión de legajos de personal.	Rosario	presential	part-time	370000	internship	{RRHH,Sueldos,Contabilidad}	t	t	t	f	\N	2026-05-10 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
81	16	Asistente Administrativo Contable	Gestión de archivo, atención telefónica y soporte administrativo general al estudio.	Rosario	presential	part-time	340000	internship	{Administrativo,"Sin experiencia",Estudiantes}	t	t	t	f	\N	2026-05-07 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
82	17	Pasante Arquitectura	Apoyo en proyectos de arquitectura sustentable, desarrollo de planos y renders 3D.	Córdoba	presential	part-time	420000	internship	{AutoCAD,Revit,Sustentabilidad}	t	t	t	t	\N	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
83	17	Dibujante Técnico CAD	Elaboración de planos técnicos, detalles constructivos y documentación de obra.	Córdoba	presential	part-time	390000	internship	{AutoCAD,Planos,Técnico}	t	t	t	f	\N	2026-05-16 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
84	17	Asistente de Obra	Apoyo en seguimiento de obra, control de avance y coordinación con contratistas.	Córdoba	presential	full-time	480000	internship	{Obra,Construcción,Gestión}	f	t	t	f	\N	2026-05-13 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
85	17	Diseñador/a 3D y Renders	Modelado 3D de proyectos arquitectónicos y generación de renders fotorrealistas.	Córdoba	hybrid	part-time	440000	internship	{3D,Renders,Lumion}	t	t	t	f	\N	2026-05-11 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
86	17	Pasante Paisajismo	Diseño de espacios verdes, selección de especies y elaboración de propuestas sustentables.	Córdoba	presential	part-time	380000	internship	{Paisajismo,Verde,Sustentabilidad}	t	t	t	f	\N	2026-05-09 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
87	17	Asistente de Presupuestos	Elaboración de cómputos métricos, presupuestos de obra y seguimiento de cotizaciones.	Córdoba	presential	part-time	400000	internship	{Presupuestos,Obra,Excel}	t	t	t	f	\N	2026-05-06 21:29:20.765352-03	2026-05-18 21:29:20.765352-03
89	18	prueba 2	2da prueba de prueba	Trelew	presential	part-time	1111111	flexible	{}	f	t	f	f	\N	2026-05-23 19:31:23.817-03	2026-05-23 19:57:36.368-03
88	18	prueba	prueba prueba de la prueba	Trelew	presential	part-time	12000	flexible	{}	f	t	f	f	\N	2026-05-23 19:20:44.364-03	2026-05-23 19:58:23.904-03
90	10	Ayudante de pañol	Mantenimiento y organización en pañol de taller mecánico.	Buenos Aires	presential	part-time	800000	flexible	{taller,pañol,auxiliar}	f	t	t	f	\N	2026-05-27 00:58:49.257-03	2026-05-27 19:06:17.942-03
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, "userId", type, title, message, "isRead", "relatedId", "createdAt", "updatedAt") FROM stdin;
5	27	application_update	Nueva postulación recibida	Juan Perez se postuló a "Repositor de Mercadería".	t	42	2026-05-22 01:51:26.475-03	2026-05-22 01:51:43.501-03
6	1	application_update	Actualización de tu postulación	Repositor de Mercadería: ¡Te invitaron a una entrevista!	t	42	2026-05-22 01:56:21.548-03	2026-05-22 02:09:05.796-03
7	1	application_update	Actualización de tu postulación	Repositor de Mercadería: Tu postulación está siendo revisada.	t	42	2026-05-22 01:56:22.99-03	2026-05-22 02:09:06.863-03
8	1	application_update	Actualización de tu postulación	Repositor de Mercadería: Tu postulación no fue seleccionada en esta ocasión.	t	42	2026-05-22 02:11:34.858-03	2026-05-22 02:12:01.339-03
9	27	application_update	Nueva postulación recibida	Juan Perez se postuló a "Auxiliar Administrativo de Logística".	t	44	2026-05-22 02:18:37.415-03	2026-05-22 02:18:45.23-03
10	1	application_update	Actualización de tu postulación	Auxiliar Administrativo de Logística: Tu postulación está siendo revisada.	t	44	2026-05-22 02:18:52.514-03	2026-05-22 02:21:03.443-03
11	27	application_update	Nueva postulación recibida	Juan Perez se postuló a "Asistente de Inventario".	t	46	2026-05-23 19:06:37.065-03	2026-05-23 19:06:43.189-03
12	1	application_update	Actualización de tu postulación	Asistente de Inventario: ¡Te invitaron a una entrevista!	t	46	2026-05-23 19:06:51.333-03	2026-05-23 19:06:59.33-03
13	35	application_update	Nueva postulación recibida	Juan Perez se postuló a "prueba".	t	88	2026-05-23 19:21:03.642-03	2026-05-23 19:23:48.424-03
14	1	application_update	Actualización de tu postulación	prueba: Tu postulación está siendo revisada.	t	88	2026-05-23 19:21:36.389-03	2026-05-23 19:56:12.183-03
15	35	application_update	Nueva postulación recibida	Juan Perez se postuló a "prueba 2".	t	89	2026-05-23 19:56:47.384-03	2026-05-23 20:16:20.371-03
16	1	application_update	Actualización de tu postulación	prueba 2: Tu postulación está siendo revisada.	t	89	2026-05-23 19:57:11.29-03	2026-05-23 20:30:43.561-03
17	31	application_update	Nueva postulación recibida	Juan Perez se postuló a "Diseñador/a UX/UI".	f	67	2026-05-27 00:44:06.183-03	2026-05-27 00:44:06.183-03
19	1	application_update	Actualización de tu postulación	Asistente de Inventario: Tu postulación no fue seleccionada en esta ocasión.	t	46	2026-05-27 01:01:02.444-03	2026-06-08 12:50:53.17-03
18	1	application_update	Actualización de tu postulación	Auxiliar Administrativo de Logística: Tu postulación no fue seleccionada en esta ocasión.	t	44	2026-05-27 01:00:56.374-03	2026-06-08 12:50:56.741-03
20	29	application_update	Nueva postulación recibida	Juan Perez se postuló a "Repositor/a de Góndola".	f	53	2026-06-08 12:52:26.01-03	2026-06-08 12:52:26.01-03
\.


--
-- Data for Name: reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reports (id, "reportedBy", type, "targetId", reason, status, "createdAt", "updatedAt") FROM stdin;
1	36	offer	47	reporte de prueba	resolved	2026-05-27 19:53:23.663-03	2026-05-27 19:53:42.587-03
\.


--
-- Data for Name: saved_offers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.saved_offers (id, "studentId", "jobOfferId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: student_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.student_profiles (id, "userId", "firstName", "lastName", bio, institution, career, "studyYear", city, availability, "cvFileName", "cvPath", "avatarPath", "createdAt", "updatedAt") FROM stdin;
2	36	Gaston	Gastonez	Soy re capo en rfactor	UNP	Matemática	1	Rawson	full-time	HORARIOS Ingenier__a.pdf	C:\\Users\\enzob\\UniWork\\backend\\uploads\\cvs\\36-1779853023861.pdf	\N	2026-05-27 00:34:19.526-03	2026-05-27 00:37:06.993-03
3	37	Raul	Suarez	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-06-08 12:43:07.305-03	2026-06-08 12:43:07.305-03
1	1	Juan	Perez	Soy Juan	UCES	Ingenieria	\N	Buenos Aires	\N	Consigna para el final.pdf	C:\\Users\\enzob\\UniWork\\backend\\uploads\\cvs\\1-1778707747454.pdf	\N	2026-05-10 14:36:58.22-03	2026-06-08 12:55:12.358-03
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password, role, "isActive", "isVerified", "createdAt", "updatedAt", "tokenVersion") FROM stdin;
27	rrhh@deposito-logisticaba.com	$2b$10$X.80KLwN8rJ16iOhqV3g4epn3EriwOZ.uo/s3KU/xRmf1uDVpcBiO	company	t	f	2026-05-18 21:29:20.765352-03	2026-07-04 04:09:20.74-03	11
1	estudiante@test.com	$2b$10$XqCUEfcxlf7WoJSBbNuXI.XOPPbvSKeejWPkpF9CdQ4dSS48SIhia	student	t	f	2026-05-10 14:36:58.211-03	2026-07-04 04:23:52.733-03	10
28	contacto@pizzerialunanueva.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
29	rrhh@supermercadoeldía.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
30	personal@cafeteriasol.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
31	rrhh@devstudioarg.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
3	admin@uniwork.com	$2b$10$Q/9fR/IOJZZP4xA5njLNo.TsoNqr5EF4Kd6HiQXPKsZ9TxCtt36oS	admin	t	f	2026-05-10 16:48:54.805-03	2026-07-05 06:22:07.474-03	7
32	datos@datamindba.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
33	rrhh@estudiogomezcontadores.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
34	contacto@arquitecturaverde.com	$2b$10$oFtgThLkhB0o12NzOiOrFeTpYjUP6roZBiwtUF.sOIeWwCyk97ng6	company	t	f	2026-05-18 21:29:20.765352-03	2026-05-18 21:29:20.765352-03	0
35	empresa@prueba.com	$2b$10$6P77FftLQpVZYw3eDs9FquTdWao1KVM/4A9OV28grxHiCMrs/dEPq	company	f	f	2026-05-23 19:15:04.28-03	2026-05-24 05:25:40.032-03	1
36	gaston@test.com	$2b$10$DaCIbC9p7FoQkaz54z0F9Oqg06.BkKmwAB8YHTT0tsN8Zfzq4Mi9q	student	t	f	2026-05-27 00:34:19.466-03	2026-05-27 18:07:57.224-03	12
37	raulsuarez@test.com	$2b$10$1s03efSqUoW/.6kuRjxuQumAwThWslAycvr18kWCZ1IQaCa4QLWOS	student	t	f	2026-06-08 12:43:07.265-03	2026-06-08 12:44:38.92-03	1
\.


--
-- Name: applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.applications_id_seq', 9, true);


--
-- Name: company_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.company_profiles_id_seq', 18, true);


--
-- Name: job_offers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_offers_id_seq', 90, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 20, true);


--
-- Name: reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reports_id_seq', 1, true);


--
-- Name: saved_offers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.saved_offers_id_seq', 1, false);


--
-- Name: student_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.student_profiles_id_seq', 3, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 37, true);


--
-- Name: applications applications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_pkey PRIMARY KEY (id);


--
-- Name: company_profiles company_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_profiles
    ADD CONSTRAINT company_profiles_pkey PRIMARY KEY (id);


--
-- Name: company_profiles company_profiles_userId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_profiles
    ADD CONSTRAINT "company_profiles_userId_key" UNIQUE ("userId");


--
-- Name: job_offers job_offers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_offers
    ADD CONSTRAINT job_offers_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: reports reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (id);


--
-- Name: saved_offers saved_offers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_offers
    ADD CONSTRAINT saved_offers_pkey PRIMARY KEY (id);


--
-- Name: student_profiles student_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_profiles
    ADD CONSTRAINT student_profiles_pkey PRIMARY KEY (id);


--
-- Name: student_profiles student_profiles_userId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_profiles
    ADD CONSTRAINT "student_profiles_userId_key" UNIQUE ("userId");


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_email_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key1 UNIQUE (email);


--
-- Name: users users_email_key10; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key10 UNIQUE (email);


--
-- Name: users users_email_key11; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key11 UNIQUE (email);


--
-- Name: users users_email_key12; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key12 UNIQUE (email);


--
-- Name: users users_email_key13; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key13 UNIQUE (email);


--
-- Name: users users_email_key14; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key14 UNIQUE (email);


--
-- Name: users users_email_key15; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key15 UNIQUE (email);


--
-- Name: users users_email_key16; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key16 UNIQUE (email);


--
-- Name: users users_email_key17; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key17 UNIQUE (email);


--
-- Name: users users_email_key18; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key18 UNIQUE (email);


--
-- Name: users users_email_key19; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key19 UNIQUE (email);


--
-- Name: users users_email_key2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key2 UNIQUE (email);


--
-- Name: users users_email_key20; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key20 UNIQUE (email);


--
-- Name: users users_email_key21; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key21 UNIQUE (email);


--
-- Name: users users_email_key22; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key22 UNIQUE (email);


--
-- Name: users users_email_key23; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key23 UNIQUE (email);


--
-- Name: users users_email_key24; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key24 UNIQUE (email);


--
-- Name: users users_email_key25; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key25 UNIQUE (email);


--
-- Name: users users_email_key26; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key26 UNIQUE (email);


--
-- Name: users users_email_key27; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key27 UNIQUE (email);


--
-- Name: users users_email_key28; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key28 UNIQUE (email);


--
-- Name: users users_email_key29; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key29 UNIQUE (email);


--
-- Name: users users_email_key3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key3 UNIQUE (email);


--
-- Name: users users_email_key30; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key30 UNIQUE (email);


--
-- Name: users users_email_key31; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key31 UNIQUE (email);


--
-- Name: users users_email_key32; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key32 UNIQUE (email);


--
-- Name: users users_email_key33; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key33 UNIQUE (email);


--
-- Name: users users_email_key34; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key34 UNIQUE (email);


--
-- Name: users users_email_key35; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key35 UNIQUE (email);


--
-- Name: users users_email_key36; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key36 UNIQUE (email);


--
-- Name: users users_email_key37; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key37 UNIQUE (email);


--
-- Name: users users_email_key38; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key38 UNIQUE (email);


--
-- Name: users users_email_key39; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key39 UNIQUE (email);


--
-- Name: users users_email_key4; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key4 UNIQUE (email);


--
-- Name: users users_email_key40; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key40 UNIQUE (email);


--
-- Name: users users_email_key41; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key41 UNIQUE (email);


--
-- Name: users users_email_key42; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key42 UNIQUE (email);


--
-- Name: users users_email_key43; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key43 UNIQUE (email);


--
-- Name: users users_email_key44; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key44 UNIQUE (email);


--
-- Name: users users_email_key45; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key45 UNIQUE (email);


--
-- Name: users users_email_key46; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key46 UNIQUE (email);


--
-- Name: users users_email_key47; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key47 UNIQUE (email);


--
-- Name: users users_email_key48; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key48 UNIQUE (email);


--
-- Name: users users_email_key49; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key49 UNIQUE (email);


--
-- Name: users users_email_key5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key5 UNIQUE (email);


--
-- Name: users users_email_key50; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key50 UNIQUE (email);


--
-- Name: users users_email_key51; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key51 UNIQUE (email);


--
-- Name: users users_email_key52; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key52 UNIQUE (email);


--
-- Name: users users_email_key53; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key53 UNIQUE (email);


--
-- Name: users users_email_key54; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key54 UNIQUE (email);


--
-- Name: users users_email_key55; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key55 UNIQUE (email);


--
-- Name: users users_email_key56; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key56 UNIQUE (email);


--
-- Name: users users_email_key57; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key57 UNIQUE (email);


--
-- Name: users users_email_key58; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key58 UNIQUE (email);


--
-- Name: users users_email_key59; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key59 UNIQUE (email);


--
-- Name: users users_email_key6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key6 UNIQUE (email);


--
-- Name: users users_email_key60; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key60 UNIQUE (email);


--
-- Name: users users_email_key61; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key61 UNIQUE (email);


--
-- Name: users users_email_key62; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key62 UNIQUE (email);


--
-- Name: users users_email_key63; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key63 UNIQUE (email);


--
-- Name: users users_email_key64; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key64 UNIQUE (email);


--
-- Name: users users_email_key65; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key65 UNIQUE (email);


--
-- Name: users users_email_key66; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key66 UNIQUE (email);


--
-- Name: users users_email_key67; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key67 UNIQUE (email);


--
-- Name: users users_email_key68; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key68 UNIQUE (email);


--
-- Name: users users_email_key69; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key69 UNIQUE (email);


--
-- Name: users users_email_key7; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key7 UNIQUE (email);


--
-- Name: users users_email_key70; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key70 UNIQUE (email);


--
-- Name: users users_email_key71; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key71 UNIQUE (email);


--
-- Name: users users_email_key72; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key72 UNIQUE (email);


--
-- Name: users users_email_key73; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key73 UNIQUE (email);


--
-- Name: users users_email_key74; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key74 UNIQUE (email);


--
-- Name: users users_email_key75; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key75 UNIQUE (email);


--
-- Name: users users_email_key76; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key76 UNIQUE (email);


--
-- Name: users users_email_key8; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key8 UNIQUE (email);


--
-- Name: users users_email_key9; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key9 UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: applications_student_id_job_offer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX applications_student_id_job_offer_id ON public.applications USING btree ("studentId", "jobOfferId");


--
-- Name: saved_offers_student_id_job_offer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX saved_offers_student_id_job_offer_id ON public.saved_offers USING btree ("studentId", "jobOfferId");


--
-- Name: applications applications_jobOfferId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT "applications_jobOfferId_fkey" FOREIGN KEY ("jobOfferId") REFERENCES public.job_offers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: applications applications_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT "applications_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public.student_profiles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: company_profiles company_profiles_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_profiles
    ADD CONSTRAINT "company_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: job_offers job_offers_companyId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_offers
    ADD CONSTRAINT "job_offers_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES public.company_profiles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: reports reports_reportedBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT "reports_reportedBy_fkey" FOREIGN KEY ("reportedBy") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: saved_offers saved_offers_jobOfferId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_offers
    ADD CONSTRAINT "saved_offers_jobOfferId_fkey" FOREIGN KEY ("jobOfferId") REFERENCES public.job_offers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: saved_offers saved_offers_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_offers
    ADD CONSTRAINT "saved_offers_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public.student_profiles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: student_profiles student_profiles_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.student_profiles
    ADD CONSTRAINT "student_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict aTMQYuoiQVE7t5uq0WwUg2MVdml3srH4ozAuqsSjHZa02GGJSJobSKlvjrgqbGD

