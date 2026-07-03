/**
 * All methods return Promises even though today's implementation is
 * synchronous localStorage — this is the seam that lets a future
 * `httpRepository` implementation swap in without touching calling code.
 */
export interface CrudRepository<T, TCreate, TUpdate = Partial<TCreate>> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  create(data: TCreate): Promise<T>;
  update(id: string, data: TUpdate): Promise<T>;
  remove(id: string): Promise<void>;
}
