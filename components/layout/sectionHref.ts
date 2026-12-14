// Keep the primary menu in the reader's current edition of the OS course.
export function sectionHref(href: string, pathname: string) {
  if (href === "/os/" && (pathname === "/os/ko" || pathname.startsWith("/os/ko/"))) {
    return "/os/ko/";
  }
  return href;
}
