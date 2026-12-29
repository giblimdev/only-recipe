import Link from 'next/link'
import React from 'react'

function Foter() {
  return (
          <footer className="bg-zinc-950 py-14 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <h3 className="text-2xl font-black">
              Food<span className="text-orange-500">Express.</span>
            </h3>
            <p className="mt-4 max-w-xs text-sm leading-7 text-zinc-400">
              Votre plateforme pour découvrir les restaurants et commander
              vos plats préférés.
            </p>
          </div>
          <div>
            <h4 className="font-bold">Découvrir</h4>
            <div className="mt-4 space-y-3 text-sm text-zinc-400">
              <Link className="block hover:text-orange-400" href="/restaurants">Restaurants</Link>
              <Link className="block hover:text-orange-400" href="/categories">Catégories</Link>
              <Link className="block hover:text-orange-400" href="/offers">Promotions</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold">Partenaires</h4>
            <div className="mt-4 space-y-3 text-sm text-zinc-400">
              <Link className="block hover:text-orange-400" href="/partner">Devenir restaurateur</Link>
              <Link className="block hover:text-orange-400" href="/courier">Devenir livreur</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold">Assistance</h4>
            <div className="mt-4 space-y-3 text-sm text-zinc-400">
              <Link className="block hover:text-orange-400" href="/contact">Contact</Link>
              <Link className="block hover:text-orange-400" href="/faq">FAQ</Link>
              <Link className="block hover:text-orange-400" href="/privacy">Confidentialité</Link>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-7xl border-t border-zinc-800 px-5 pt-7 text-center text-xs text-zinc-500 lg:px-8">
          © 2026 FoodExpress. Tous droits réservés.
        </div>
      </footer>
  )
}

export default Foter