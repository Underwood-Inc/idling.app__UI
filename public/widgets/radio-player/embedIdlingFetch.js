/**
 * Relative import target for the radio embed `tsc` bundle (no path aliases in emit).
 * Standalone embed uses plain `fetch`. The Next app registers OCE via `IdlingOceEmbedRegistry`.
 */
class NoopOceConnectivityReporter {
    reportResponse() {
        return undefined;
    }
    reportTransportFailure() {
        return undefined;
    }
    reportIgnored() {
        return undefined;
    }
}
/**
 * Radio embed bridge — host calls {@link IdlingOceEmbedRegistry.register} from `OCE.ts`.
 * Standalone bundle uses `globalThis.fetch` until registration.
 */
export class IdlingOceEmbedRegistry {
    /**
     * @param nextFetch - Observed `OCE.fetch` from the host page.
     * @param engine - Optional engine for reporter access in embed code.
     */
    static register(nextFetch, engine) {
        IdlingOceEmbedRegistry.fetchImpl = nextFetch;
        IdlingOceEmbedRegistry.engineRef = engine ?? null;
    }
    /** Embed HTTP entry — delegates to registered host fetch when present. */
    static fetch(input, init) {
        return IdlingOceEmbedRegistry.fetchImpl(input, init);
    }
    static engine() {
        return (IdlingOceEmbedRegistry.engineRef ?? {
            reporter: new NoopOceConnectivityReporter(),
        });
    }
}
IdlingOceEmbedRegistry.fetchImpl = (input, init) => globalThis.fetch(input, init);
IdlingOceEmbedRegistry.engineRef = null;
