import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";

interface ProjectGridProps {
  activeCategory: string;
}

export default function ProjectGrid({
  activeCategory,
}: ProjectGridProps) {
  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter(
        (project) => project.category === activeCategory
      );

  return (
    <section>
      <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {filteredProjects.map((project, index) => {
          const isLarge = index % 3 === 0;

          return (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className={`group block ${isLarge ? "md:col-span-2" : ""
                }`}
            >
              {/* Image */}
              <div
                className={`
                  relative
                  overflow-hidden
                  rounded-[22px]
                  border
                  border-black/5
                  bg-neutral-100
                  ${isLarge
                    ? "aspect-[16/8]"
                    : "aspect-[4/3]"
                  }
                `}
              >
                <Image
                  src={project.wide}
                  alt={project.title}
                  fill
                  sizes={isLarge ? "(min-width: 1440px) 1360px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
                  loading={index < 2 ? "eager" : "lazy"}
                  className="
                    object-cover
                    object-top
                    transition-transform
                    duration-[900ms]
                    ease-[cubic-bezier(0.16,1,0.3,1)]
                    group-hover:scale-[1.025]
                  "
                />
              </div>

              {/* Project Info */}
              <div className="mt-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-[20px] font-medium tracking-[-0.035em] md:text-[26px]">
                    {project.title}
                  </h2>

                  <p className="mt-1 max-w-[520px] text-[13px] text-neutral-500 md:text-[14px]">
                    {project.description}
                  </p>

                  <p className="mt-2 text-[12px] text-neutral-400 md:text-[13px]">
                    {project.type} · {project.year}
                  </p>
                </div>

                {/* Project Arrow */}
                <div
                  className="
      flex h-10 w-10 shrink-0
      items-center justify-center
      rounded-full border border-neutral-200
      text-neutral-900
      transition-all duration-300
      group-hover:border-neutral-900
      group-hover:bg-neutral-900
      group-hover:text-white
      md:h-12 md:w-12
    "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:rotate-12"
                  >
                    <path d="M7 17 17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-[16px] text-neutral-500">
            No projects in this category yet.
          </p>
        </div>
      )}
    </section>
  );
}
