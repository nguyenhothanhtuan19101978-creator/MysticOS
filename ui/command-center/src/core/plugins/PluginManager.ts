import { pluginRegistry } from "./PluginRegistry";

class PluginManager {

    async startAll() {

        for (const plugin of pluginRegistry.list()) {

            console.log(
                `Starting Plugin: ${plugin.id}`
            );

            await plugin.start();
        }

    }

    async stopAll() {

        for (const plugin of pluginRegistry.list()) {

            await plugin.stop();
        }

    }

}

export const pluginManager =
    new PluginManager();