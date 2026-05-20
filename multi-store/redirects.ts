import type { NextConfig } from "next"

type Redirect = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>[number]


const redirects = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header',
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  } satisfies Redirect

  const rootToHomeRedirect = {
      source: '/',
      destination: "/home",
      permanent: false,
  } satisfies Redirect

  const redirects: Redirect[] = [rootToHomeRedirect,internetExplorerRedirect]

  return redirects
}

export default redirects
