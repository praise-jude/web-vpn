// Where Korapay sends customers back to, when this app is the service's public address.
export { default } from "../page";

// Only useful to someone returning from checkout, so keep it out of search results.
export const metadata = { robots: { index: false } };
