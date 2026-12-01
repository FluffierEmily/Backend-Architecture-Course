import type { ArchitectureId, ArchitectureModule } from '../../types/course';

const MODULE_CACHE = new Map<ArchitectureId, ArchitectureModule>();
const PENDING_LOADS = new Map<ArchitectureId, Promise<ArchitectureModule>>();

export function getLoadedArchitectureModule(id: ArchitectureId): ArchitectureModule | undefined {
  return MODULE_CACHE.get(id);
}

export function seedArchitectureModule(mod: ArchitectureModule): void {
  MODULE_CACHE.set(mod.id, mod);
}

export function loadArchitectureModule(id: ArchitectureId): Promise<ArchitectureModule> {
  const cached = MODULE_CACHE.get(id);
  if (cached) return Promise.resolve(cached);

  const pending = PENDING_LOADS.get(id);
  if (pending) return pending;

  let loader: Promise<ArchitectureModule>;
  switch (id) {
    case 'modular-monolith':
      loader = import('./modularMonolith').then((m) => m.modularMonolithModule);
      break;
    case 'microservices':
      loader = import('./microservices').then((m) => m.microservicesModule);
      break;
    case 'serverless':
      loader = import('./serverless').then((m) => m.serverlessModule);
      break;
    case 'event-driven':
      loader = import('./eventDriven').then((m) => m.eventDrivenModule);
      break;
    default:
      return Promise.reject(new Error(`Unknown architecture module: ${String(id)}`));
  }

  const tracked = loader
    .then((mod) => {
      MODULE_CACHE.set(id, mod);
      PENDING_LOADS.delete(id);
      return mod;
    })
    .catch((err) => {
      PENDING_LOADS.delete(id);
      throw err;
    });

  PENDING_LOADS.set(id, tracked);
  return tracked;
}
