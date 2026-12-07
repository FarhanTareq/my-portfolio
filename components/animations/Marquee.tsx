import type { Project } from "@/lib/types";

export function Marquee({ project }: { project: Project }) {
  const loop = [...project.images, ...project.images];
  return (
    <div className="proj-media mq">
      <div className="mq-track">
        {loop.map((image, index) => (
          <figure className="mq-item" key={`${image.url}-${index}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt={image.alt} width={image.width} height={image.height} loading="lazy" />
          </figure>
        ))}
      </div>
    </div>
  );
}
