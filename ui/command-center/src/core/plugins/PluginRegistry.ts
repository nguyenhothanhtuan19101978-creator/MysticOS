import type { MysticPlugin } from "./Plugin";

class PluginRegistry {

    private plugins = new Map<string, MysticPlugin>();

    register(plugin: MysticPlugin) {

        this.plugins.set(plugin.id, plugin);

    }

    get(id: string) {

        return this.plugins.get(id);

    }

    list() {

        return [...this.plugins.values()];

    }
}

export const pluginRegistry =
    new PluginRegistry();