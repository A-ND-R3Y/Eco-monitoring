export function paginate<T>(
  data: T[],
  page: number = 1,
  limit: number = 10
) {
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    total: data.length,
    page,
    limit,
    data: data.slice(start, end),
  };
}