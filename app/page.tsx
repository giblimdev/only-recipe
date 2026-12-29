import Link from "next/link";
import {
  Search,
  ShoppingBag,
  MapPin,
  Clock,
  Star,
  ArrowRight,
  Pizza,
  Sandwich,
  Fish,
  Coffee,
  Bike,
  ShieldCheck,
  Utensils,
  Heart,
  ChevronRight,
} from "lucide-react";
import Footer from "@/components/layout/footer/Footer";

const categories = [
  { name: "Pizza", icon: Pizza, image: "photo-1513104890138-7c749659a591" },
  {
    name: "Burgers",
    icon: Sandwich,
    image: "photo-1568901346375-23c9450c58cd",
  },
  { name: "Sushi", icon: Fish, image: "photo-1579871494447-9811cf80d66c" },
  { name: "Poulet", icon: Utensils, image: "photo-1626082927389-6cd097cdc6ec" },
  { name: "Desserts", icon: Coffee, image: "photo-1563805042-7684c019e1cb" },
];

const restaurants = [
  {
    name: "Italian House",
    cuisine: "Pizza • Italienne",
    rating: "4.9",
    time: "20-30 min",
    price: "Livraison offerte",
    image: "photo-1579751626657-72bc17010498",
    tag: "Populaire",
  },
  {
    name: "Burger Factory",
    cuisine: "Burger • Américain",
    rating: "4.8",
    time: "25-35 min",
    price: "Dès 2,50 €",
    image: "photo-1550547660-d9450f859349",
    tag: "Best-seller",
  },
  {
    name: "Sushi Premium",
    cuisine: "Japonais • Sushi",
    rating: "4.9",
    time: "30-40 min",
    price: "Dès 3,00 €",
    image: "photo-1579584425555-c3ce17fd4351",
    tag: "Premium",
  },
  {
    name: "Chicken House",
    cuisine: "Poulet • Fast-food",
    rating: "4.7",
    time: "20-30 min",
    price: "Dès 2,00 €",
    image: "photo-1562967914-608f82629710",
    tag: "Tendance",
  },
];

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-zinc-900">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white">
              <Utensils size={23} />
            </div>
            <span className="text-2xl font-black tracking-tight">
              Food<span className="text-orange-500">Express.</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            <Link href="/" className="text-orange-500">
              Accueil
            </Link>
            <Link href="/store" className="hover:text-orange-500">
              Store
            </Link>
            <Link href="/categories" className="hover:text-orange-500">
              Catégories
            </Link>
            <Link href="/about" className="hover:text-orange-500">
              À propos
            </Link>
            <Link href="/dev" className="hover:text-orange-500">
              DEV
            </Link>
            <Link href="/genesis" className="hover:text-orange-500">
              GENESIS
            </Link>
            <Link href="/help" className="hover:text-orange-500">
              HELP
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="hidden text-sm font-semibold sm:block"
            >
              Connexion
            </Link>
            <Link
              href="/auth/register"
              className="hidden rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 sm:block"
            >
              Inscription
            </Link>
            <Link
              href="/cart"
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 hover:bg-orange-100"
            >
              <ShoppingBag size={21} />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative mx-auto mt-5 max-w-7xl overflow-hidden rounded-[30px] bg-zinc-950">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-55"
          style={{
            backgroundImage: `url("${photo("photo-1513104890138-7c749659a591", 1800)}")`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />

        <div className="relative z-10 flex min-h-[510px] flex-col justify-center px-7 py-20 sm:px-14 lg:px-20">
          <span className="mb-6 w-fit rounded-full border border-orange-400/40 bg-orange-500/20 px-4 py-2 text-sm font-semibold text-orange-300">
            ✨ Le plaisir de bien manger
          </span>

          <h1 className="max-w-2xl text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
            Vos envies.
            <br />
            Nos restaurants.
            <br />
            <span className="text-orange-400">Votre livraison.</span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-zinc-200 sm:text-lg">
            Découvrez les meilleurs restaurants près de chez vous et faites-vous
            livrer vos plats préférés en quelques clics.
          </p>

          <div className="mt-9 flex max-w-xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">
            <div className="flex flex-1 items-center gap-3 px-3">
              <MapPin className="shrink-0 text-orange-500" size={22} />
              <input
                type="text"
                placeholder="Votre adresse de livraison"
                className="w-full min-w-0 bg-transparent py-3 text-sm text-zinc-900 outline-none"
              />
            </div>
            <Link
              href="/restaurants"
              className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-4 font-bold text-white transition hover:bg-orange-600"
            >
              <Search size={19} />
              Trouver un restaurant
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap gap-6 text-sm text-white/90">
            <span className="flex items-center gap-2">
              <Clock size={17} className="text-orange-400" />
              Livraison rapide
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-orange-400" />
              Paiement sécurisé
            </span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mb-9 flex items-end justify-between">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-orange-500">
              Explorez nos saveurs
            </p>
            <h2 className="text-3xl font-black sm:text-4xl">
              Que souhaitez-vous manger ?
            </h2>
          </div>
          <Link
            href="/categories"
            className="hidden items-center gap-2 text-sm font-bold text-orange-500 sm:flex"
          >
            Toutes les catégories <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.name}
                href={`/categories/${category.name.toLowerCase()}`}
                className="group relative h-48 overflow-hidden rounded-2xl bg-zinc-900"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-110"
                  style={{
                    backgroundImage: `url("${photo(category.image, 500)}")`,
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <Icon size={20} className="mb-2 text-orange-400" />
                  <h3 className="text-lg font-bold">{category.name}</h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* RESTAURANTS */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-widest text-orange-500">
                Nos meilleures adresses
              </p>
              <h2 className="text-3xl font-black sm:text-4xl">
                Restaurants populaires
              </h2>
              <p className="mt-3 text-zinc-500">
                Les établissements préférés de nos clients.
              </p>
            </div>
            <Link
              href="/restaurants"
              className="hidden items-center gap-2 font-bold text-orange-500 sm:flex"
            >
              Tout découvrir <ChevronRight size={20} />
            </Link>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {restaurants.map((restaurant) => (
              <Link
                href="/restaurants"
                key={restaurant.name}
                className="group overflow-hidden rounded-2xl border border-zinc-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-52 overflow-hidden">
                  <div
                    className="h-full w-full bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{
                      backgroundImage: `url("${photo(restaurant.image, 700)}")`,
                    }}
                  />
                  <span className="absolute left-3 top-3 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white">
                    {restaurant.tag}
                  </span>
                  <button
                    type="button"
                    aria-label="Ajouter aux favoris"
                    className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-zinc-700"
                  >
                    <Heart size={18} />
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{restaurant.name}</h3>
                    <span className="flex items-center gap-1 text-sm font-bold">
                      <Star
                        size={15}
                        className="fill-yellow-400 text-yellow-400"
                      />
                      {restaurant.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">
                    {restaurant.cuisine}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock size={14} /> {restaurant.time}
                    </span>
                    <span>{restaurant.price}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PROMOTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-[30px] bg-orange-500">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25"
            style={{
              backgroundImage: `url("${photo("photo-1565299624946-b28f40a0ae38", 1400)}")`,
            }}
          />
          <div className="relative z-10 flex flex-col items-start justify-between gap-10 p-8 sm:p-14 md:flex-row md:items-center">
            <div className="max-w-xl text-white">
              <span className="text-sm font-bold uppercase tracking-widest text-orange-100">
                Une première commande ?
              </span>
              <h2 className="mt-4 text-3xl font-black sm:text-5xl">
                Faites-vous plaisir avec votre prochaine commande !
              </h2>
              <p className="mt-4 text-orange-50">
                Découvrez de nouvelles saveurs et profitez de nos offres
                disponibles auprès de nos restaurants partenaires.
              </p>
              <Link
                href="/restaurants"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-4 font-bold text-orange-600 transition hover:bg-orange-50"
              >
                Découvrir les restaurants <ArrowRight size={18} />
              </Link>
            </div>
            <div className="hidden rounded-full border border-white/40 bg-white/15 p-8 backdrop-blur sm:block">
              <Bike size={110} className="text-white" />
            </div>
          </div>
        </div>
      </section>

      {/* AVANTAGES */}
      <section className="border-t border-zinc-100 bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
              Pourquoi nous choisir ?
            </p>
            <h2 className="mt-3 text-3xl font-black">
              Commander devient un plaisir.
            </h2>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {[
              {
                icon: Bike,
                title: "Livraison rapide",
                desc: "Vos plats préférés livrés directement chez vous.",
              },
              {
                icon: ShieldCheck,
                title: "Paiement sécurisé",
                desc: "Des transactions simples et protégées.",
              },
              {
                icon: Heart,
                title: "Restaurants de qualité",
                desc: "Une sélection d'établissements et de cuisines variées.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Icon size={30} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-zinc-500">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </main>
  );
}
