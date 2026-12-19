import { projects } from "../src/lib/projects.ts";

let index = 0;

export function nextProject() {
  index = (index + 1) % projects.length;
}

export function uniqueCardId() {
  const id = projects[index].id;
  return id !== "" && projects.filter((project) => project.id === id).length === 1;
}

export function publishedLinksUseHttps() {
  const project = projects[index];
  return (
    (project.showVisit === false || project.url.startsWith("https://")) &&
    (!project.githubUrl || project.githubUrl.startsWith("https://"))
  );
}
