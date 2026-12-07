import type { Project } from "@/lib/types";

export function ShowcaseGrid({ project }: { project: Project }) {
  return (
    <div className="proj-media">
      <div className="sg">
        {project.images.map((image, index) => (
          <figure key={`${image.url}-${index}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
            {image.caption || image.label ? <figcaption>{image.caption || image.label}</figcaption> : null}
          </figure>
        ))}
      </div>
    </div>
  );
}
