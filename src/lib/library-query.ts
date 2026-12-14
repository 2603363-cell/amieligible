import { queryOptions } from "@tanstack/react-query";
import { getLibrary } from "./library.functions";

export const libraryQuery = queryOptions({
  queryKey: ["library"],
  queryFn: () => getLibrary(),
  staleTime: 60_000,
});
