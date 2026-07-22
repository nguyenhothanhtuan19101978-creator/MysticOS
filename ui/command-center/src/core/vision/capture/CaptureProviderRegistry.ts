import type { CaptureProvider } from "./CaptureProvider";

class CaptureProviderRegistry {

    private providers =
        new Map<string, CaptureProvider>();

    private defaultProvider?: string;

    register(provider: CaptureProvider) {

        this.providers.set(
            provider.id,
            provider
        );

        // Provider đầu tiên sẽ trở thành mặc định
        if (!this.defaultProvider) {
            this.defaultProvider = provider.id;
        }

    }

    get(id: string) {

        return this.providers.get(id);

    }

    list() {

        return [
            ...this.providers.values()
        ];

    }

    setDefault(id: string) {

        if (this.providers.has(id)) {
            this.defaultProvider = id;
        }

    }

    default() {

        if (!this.defaultProvider)
            return undefined;

        return this.providers.get(
            this.defaultProvider
        );

    }

}

export const captureProviderRegistry =
    new CaptureProviderRegistry();