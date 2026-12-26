import Link from "next/link";
import { ChevronRight } from "lucide-react";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-8 mt-2 w-full bg-[#18181b] px-4 py-2.5 text-stone-100 sm:px-6"
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-4">
        <li>
          <Link
            href="/"
            className="hover:text-amber-300 hover:underline focus-visible:outline-amber-300"
          >
            Home
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex min-w-0 items-center gap-2"
            >
              <ChevronRight
                size={12}
                aria-hidden="true"
                className="shrink-0 text-amber-400"
              />

              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="wrap-anywhere hover:text-amber-300 hover:underline focus-visible:outline-amber-300"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "wrap-anywhere font-medium text-amber-400" : "wrap-anywhere"}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
