import { CartBadge } from '@/components/public/CartBadge';
import { CartBar } from '@/components/public/CartBar';

type Tab = 'menu' | 'carrito';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'menu', label: 'Menú', icon: 'restaurant_menu' },
  { id: 'carrito', label: 'Carrito', icon: 'shopping_cart' },
];

export function PublicBottomNav({ slug, active }: { slug: string; active: Tab }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {active === 'menu' && <CartBar slug={slug} />}
      <div className="flex justify-center gap-2 border-t border-gray-100 bg-white px-4 pb-6 pt-2 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {TABS.map((tab) => {
          const isActive = tab.id === active;
          return (
            <a
              key={tab.id}
              href={`/${slug}/${tab.id}`}
              aria-current={isActive ? 'page' : undefined}
              className={`flex max-w-48 flex-1 flex-col items-center justify-end gap-1 ${
                isActive
                  ? 'text-[var(--color-primary)]'
                  : 'text-gray-500 hover:text-[var(--color-primary)] transition-colors'
              }`}
            >
              <div className="relative flex h-8 items-center justify-center">
                {tab.id === 'carrito' && !isActive && <CartBadge />}
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: '"FILL" 1' } : undefined}
                >
                  {tab.icon}
                </span>
              </div>
              <p className="text-xs font-medium leading-normal tracking-[0.015em]">{tab.label}</p>
            </a>
          );
        })}
      </div>
    </div>
  );
}
