// Uso: npm run db:seed [-- --yes]
// Resetea la base y carga cuentas demo, campañas y donaciones con fechas relativas a hoy.
import { readFile } from "node:fs/promises";
import { createAdmin, resetDatabase } from "./db-reset.mjs";

const PASSWORD = "demo1234";
const BUCKET = "donations";
const ASSETS_DIR = new URL("./seed-assets/", import.meta.url);

const INSTITUTIONS = [
  {
    email: "hogar@demo.donareasy.com",
    photo: "ropa-infantil.jpg",
    profile: {
      name: "Hogar Santa Rita",
      director: "María Fernández",
      address: "Av. Colón 1234",
      province: "Córdoba",
      city: "Córdoba",
      phone: "3514567890",
      foundation_date: "1998-03-15",
      bank: "hogar.santarita",
      lore: "Hogar de niños y adolescentes en situación de vulnerabilidad.",
    },
  },
  {
    email: "comedor@demo.donareasy.com",
    photo: "alimentos.jpg",
    profile: {
      name: "Comedor Los Peques",
      director: "Jorge Ramírez",
      address: "Calle 25 de Mayo 870",
      province: "Buenos Aires",
      city: "La Plata",
      phone: "2214433221",
      foundation_date: "2010-08-01",
      bank: "comedor.lospeques",
      lore: "Comedor comunitario que brinda almuerzo y merienda a 120 chicos.",
    },
  },
];

const DONORS = [
  {
    email: "lucia@demo.donareasy.com",
    profile: {
      name: "Lucía",
      lastname: "Gómez",
      dni: 35123456,
      address: "Belgrano 456",
      province: "Córdoba",
      city: "Córdoba",
      phone: "3519876543",
    },
  },
  {
    email: "martin@demo.donareasy.com",
    profile: {
      name: "Martín",
      lastname: "Pérez",
      dni: 30987654,
      address: "Diagonal 74 1500",
      province: "Buenos Aires",
      city: "La Plata",
      phone: "2215556677",
    },
  },
  {
    email: "sofia@demo.donareasy.com",
    profile: { name: "Sofía", lastname: "Martínez", dni: 38456789, address: "San Martín 220", province: "Córdoba", city: "Villa Carlos Paz", phone: "3541223344" },
  },
  {
    email: "diego@demo.donareasy.com",
    profile: { name: "Diego", lastname: "Fernández", dni: 33222111, address: "Calle 7 980", province: "Buenos Aires", city: "La Plata", phone: "2214001122" },
  },
  {
    email: "valentina@demo.donareasy.com",
    profile: { name: "Valentina", lastname: "López", dni: 40111222, address: "Rivadavia 3100", province: "Buenos Aires", city: "CABA", phone: "1145678901" },
  },
  {
    email: "carla@demo.donareasy.com",
    profile: { name: "Carla", lastname: "Sosa", dni: 36789012, address: "Ituzaingó 45", province: "Córdoba", city: "Córdoba", phone: "3517654321" },
  },
];

// Peso de cada donante registrado al repartir donaciones (mismo orden que DONORS).
const DONOR_WEIGHTS = [4, 4, 3, 2, 1, 1];

// Donantes invitados: sin cuenta, una donación cada uno.
const GUESTS = [
  ["Ramiro", "Acosta", "3416001001", "Bv. Oroño 1450"],
  ["Paula", "Benítez", "3416002002", "Córdoba 2350"],
  ["Esteban", "Castro", "3416003003", "Pellegrini 980"],
  ["Julieta", "Díaz", "3416004004", "San Lorenzo 1720"],
  ["Tomás", "Herrera", "3416005005", "Av. Francia 640"],
  ["Agustina", "Molina", "3416006006", "Mendoza 3105"],
  ["Nicolás", "Romero", "3416007007", "Bv. Rondeau 2210"],
  ["Florencia", "Vega", "3416008008", "Entre Ríos 455"],
];

const CAMPAIGNS = [
  ["Alimentos", "Necesitamos leche, fideos y arroz para las meriendas de la semana.", "200 kg", "food", 12],
  ["Ropa", "Campaña de abrigo: camperas, buzos y frazadas para el invierno.", "150 prendas", "clothing", 10],
  ["Útiles escolares", "Cuadernos, lápices y mochilas para el inicio de clases.", "80 kits", "school", 8],
  ["Higiene", "Pañales, jabón, shampoo y pasta dental para los chicos del hogar.", "100 unidades", "hygiene", 15],
  ["Merienda", "Galletitas, cacao y azúcar para la merienda de la tarde.", "120 kg", "food", 10],
  ["Botiquín", "Gasas, alcohol, termómetros y curitas para la enfermería del comedor.", "30 botiquines", "health", 6],
  ["Juguetes", "Juguetes en buen estado para el Día de las Infancias.", null, "toys", 6],
  ["Equipamiento del comedor", "Mesas, sillas y una heladera para el salón donde comen los chicos.", "20 artículos", "household", 5],
  ["Biblioteca", "Libros de cuentos y de texto para armar la biblioteca del hogar.", "200 libros", "school", 8],
  ["Frazadas", "Frazadas y acolchados para las noches de frío.", "80 unidades", "clothing", 8],
  ["Calzado", "Zapatillas para chicos de 6 a 14 años, talles 28 a 40.", "60 pares", "clothing", 6],
];

// La imagen sale de scripts/seed-assets/ (créditos en CREDITS.md).
const GOODS = [
  ["clothing", "Camperas de abrigo", "Camperas talle M y L en muy buen estado.", "camperas.jpg"],
  ["clothing", "Bolsa de ropa infantil", "Bodies y remeras de bebé, lavados y ordenados.", "ropa-infantil.jpg"],
  ["food", "Caja de alimentos no perecederos", "Conservas de arvejas, fideos y arroz.", "alimentos.jpg"],
  ["food", "Leche en polvo", "Diez latas de 800 g.", "leche-en-polvo.jpg"],
  ["school", "Útiles escolares", "Cuadernos, lápices de colores, tijera y plasticola.", "utiles.jpg"],
  ["hygiene", "Pañales", "Tres paquetes de pañales descartables.", "panales.jpg"],
  ["toys", "Juegos de mesa", "Varios juegos completos.", "juegos-de-mesa.jpg"],
  ["school", "Libros infantiles", "Una caja con 20 libros.", "libros.jpg"],
  ["health", "Botiquín de primeros auxilios", "Gasas, vendas, alcohol y un termómetro digital.", null],
  ["health", "Silla de ruedas", "Plegable, en buen estado.", null],
  ["household", "Heladera", "Heladera con freezer, funcionando.", null],
  ["household", "Mesa y seis sillas", "De madera, para el comedor.", null],
  ["toys", "Pelotas de fútbol", "Cinco pelotas número 5.", null],
];

async function uploadAssets(supabase) {
  const urls = {};
  for (const [, , , file] of GOODS) {
    if (!file) continue;
    const body = await readFile(new URL(file, ASSETS_DIR));
    const path = `seed-${file}`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, body, { contentType: "image/jpeg", upsert: true });
    if (error) throw new Error(`Subiendo ${file}: ${error.message}`);
    urls[file] = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  return urls;
}

// Misma key que arma la app: la carpeta es el id del usuario (policy del bucket `institutions`).
async function uploadInstitutionPhoto(supabase, userId, file) {
  const body = await readFile(new URL(file, ASSETS_DIR));
  const path = `${userId}/portada.jpg`;
  const bucket = supabase.storage.from("institutions");
  const { error } = await bucket.upload(path, body, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error(`Subiendo ${file}: ${error.message}`);
  return bucket.getPublicUrl(path).data.publicUrl;
}

const CANCELLATION_REASONS = [
  "No podemos recibir este tipo de donación por el momento.",
  "No hay espacio de almacenamiento disponible.",
  "El método de entrega no es viable para la institución.",
];

// PRNG con semilla fija: cada corrida genera los mismos datos.
let prngState = 42;
function random() {
  prngState = (prngState * 1103515245 + 12345) % 2 ** 31;
  return prngState / 2 ** 31;
}
const pick = (arr) => arr[Math.floor(random() * arr.length)];
const daysAgo = (days) => new Date(Date.now() - days * 86_400_000);
const isoDate = (date) => date.toISOString().split("T")[0];

async function getRoleIds(supabase) {
  const { data, error } = await supabase.from("roles").select("id, name");
  if (error) throw error;
  const byName = Object.fromEntries(data.map((r) => [r.name, r.id]));
  if (!byName.donor || !byName.institution) {
    throw new Error("La tabla roles debe tener 'donor' e 'institution'.");
  }
  return byName;
}

// El trigger handle_new_auth_user crea la fila de public.users.
async function createAccount(supabase, email, roleId) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
  });
  if (error) throw new Error(`Creando ${email}: ${error.message}`);
  const userId = data.user.id;

  const roleResult = await supabase.from("user_roles").insert({ user_id: userId, role_id: roleId });
  if (roleResult.error) throw roleResult.error;
  const userResult = await supabase
    .from("users")
    .update({ onboarding_complete: true })
    .eq("id", userId);
  if (userResult.error) throw userResult.error;
  return userId;
}

async function insertReturningIds(supabase, table, rows) {
  const { data, error } = await supabase.from(table).insert(rows).select("id");
  if (error) throw new Error(`Insertando en ${table}: ${error.message}`);
  return data.map((r) => r.id);
}

const DAY = 86_400_000;

// Las recientes quedan casi todas pendientes; las viejas, casi todas resueltas.
function statusFor(ageDays) {
  const r = random();
  if (ageDays <= 10) return r < 0.6 ? "pending" : r < 0.85 ? "accepted" : "rejected";
  if (r < 0.04) return "pending";
  if (r < 0.24) return "accepted";
  return r < 0.84 ? "delivered" : "rejected";
}

function buildDonation(imageUrls, donorId, institutionId, ageDays, initialStatus = statusFor(ageDays)) {
  const created = new Date(Date.now() - ageDays * DAY - Math.floor(random() * DAY));
  const isMoney = random() < 0.35;
  const [category, name, description, file] = pick(GOODS);
  const after = (from, minDays, maxDays) => new Date(from.getTime() + (minDays + random() * (maxDays - minDays)) * DAY);

  let status = initialStatus;
  const donation = {
    donor_id: donorId,
    institution_id: institutionId,
    date_created: created.toISOString(),
    attachment_url: isMoney || !file ? "" : imageUrls[file],
    attachment_name: isMoney || !file ? null : file,
    category: isMoney ? "money" : category,
    delivery_method: isMoney ? "transfer" : pick(["pickup", "shipment"]),
    name: isMoney ? null : name,
    description: isMoney ? null : description,
    amount: isMoney ? pick([3000, 5000, 10000, 15000, 25000, 50000]) : null,
  };
  if (status === "rejected") {
    donation.date_cancelled = after(created, 0.1, 3).toISOString();
    donation.cancellation_reason = pick(CANCELLATION_REASONS);
  }
  if (status === "accepted" || status === "delivered") {
    const accepted = after(created, 0.1, 4);
    if (accepted.getTime() > Date.now()) status = "pending";
    else donation.date_accepted = accepted.toISOString();
    const delivered = after(accepted, 1, 10);
    if (status === "delivered" && delivered.getTime() > Date.now()) status = "accepted";
    if (status === "delivered") donation.dellivered_date = delivered.toISOString();
  }
  return { ...donation, status };
}

// Más donaciones en los meses recientes: la serie mensual crece.
const recentAge = () => Math.floor(random() ** 1.5 * 175) + 1;

// Días desde un día al azar del mes calendario `monthsBack` (0 = el actual, sin pasar de hoy).
function ageInMonth(monthsBack) {
  const now = new Date();
  const lastDay = monthsBack === 0 ? Math.max(now.getDate() - 1, 1) : 28;
  const date = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1 + Math.floor(random() * lastDay));
  return Math.max(Math.floor((now.getTime() - date.getTime()) / DAY), 0);
}

function weightedPick(items, weights) {
  let r = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) if ((r -= weights[i]) < 0) return items[i];
  return items[items.length - 1];
}

async function seed() {
  const supabase = createAdmin();
  await resetDatabase(supabase);
  const roles = await getRoleIds(supabase);

  const institutionRows = [];
  for (const { email, photo, profile } of INSTITUTIONS) {
    const userId = await createAccount(supabase, email, roles.institution);
    const image_url = await uploadInstitutionPhoto(supabase, userId, photo);
    institutionRows.push({ ...profile, image_url, user_id: userId, approved: true });
  }
  const institutionIds = await insertReturningIds(supabase, "institutions", institutionRows);

  const donorRows = [];
  for (const { email, profile } of DONORS) {
    const userId = await createAccount(supabase, email, roles.donor);
    donorRows.push({ ...profile, email, user_id: userId });
  }
  const donorIds = await insertReturningIds(supabase, "donors", donorRows);
  console.log("✓ Cuentas demo creadas");

  const campaigns = CAMPAIGNS.map(([type, description, quantity, category, goal], i) => {
    const finished = i >= CAMPAIGNS.length - 2;
    // Las tres primeras vencen en ≤14 días: llenan "Vencen pronto" del inicio y el badge de la tabla.
    const endsIn = i < 3 ? [2, 6, 12][i] : 30 + i * 10;
    return {
      institution_id: institutionIds[i % institutionIds.length],
      type,
      description,
      quantity,
      category,
      goal,
      start_date: isoDate(daysAgo(finished ? 150 - i * 5 : 90 - i * 10)),
      termination_date: isoDate(finished ? daysAgo(20) : daysAgo(-endsIn)),
      finished,
    };
  });
  const campaignIds = await insertReturningIds(supabase, "campaigns", campaigns);
  console.log(`✓ ${campaigns.length} campañas`);

  const guestIds = await insertReturningIds(
    supabase,
    "donors",
    GUESTS.map(([name, lastname, phone, address]) => ({
      name,
      lastname,
      phone,
      address,
      province: "Santa Fe",
      city: "Rosario",
      email: `${name.toLowerCase()}.${lastname.toLowerCase()}@example.com`.normalize("NFD").replace(/\p{Diacritic}/gu, ""),
      is_guest: true,
    })),
  );

  const imageUrls = await uploadAssets(supabase);
  console.log(`✓ ${GOODS.filter(([, , , file]) => file).length} imágenes subidas al bucket ${BUCKET}`);

  const donations = [];
  // Lucía y Martín donan todos los meses: racha de 7 meses en la portada.
  for (const donorId of donorIds.slice(0, 2))
    for (let month = 0; month < 7; month++)
      donations.push(buildDonation(imageUrls, donorId, pick(institutionIds), ageInMonth(month)));
  for (let i = 0; i < 80; i++)
    donations.push(buildDonation(imageUrls, weightedPick(donorIds, DONOR_WEIGHTS), pick(institutionIds), recentAge()));
  for (const guestId of guestIds)
    donations.push(buildDonation(imageUrls, guestId, pick(institutionIds), recentAge()));
  donations.push(
    buildDonation(imageUrls, donorIds[0], null, 2, "pending"),
    buildDonation(imageUrls, donorIds[1], null, 1, "pending")
  );
  // Parte de las dirigidas se vincula a una campaña activa de su misma institución.
  const activeCampaigns = campaigns
    .map((campaign, i) => ({ ...campaign, id: campaignIds[i] }))
    .filter((campaign) => !campaign.finished);
  for (const donation of donations) {
    const created = isoDate(new Date(donation.date_created));
    const options = activeCampaigns.filter(
      (c) => c.institution_id === donation.institution_id && c.start_date <= created
    );
    if (options.length > 0 && random() < 0.5) donation.campaign_id = pick(options).id;
  }
  await insertReturningIds(supabase, "donations", donations);
  const linked = donations.filter((d) => d.campaign_id).length;
  console.log(
    `✓ ${donations.length} donaciones (2 abiertas, ${linked} vinculadas a campañas, ${GUESTS.length} de invitados)`
  );

  console.log(`\nCuentas demo (contraseña: ${PASSWORD}):`);
  for (const { email, profile } of INSTITUTIONS) console.log(`  institución  ${email}  (${profile.name})`);
  for (const { email, profile } of DONORS) console.log(`  donante      ${email}  (${profile.name} ${profile.lastname})`);
}

seed().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
