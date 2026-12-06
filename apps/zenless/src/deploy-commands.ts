import { deployCommands } from "@build-desk/discord-bot";
import { guide } from "./guide";

await deployCommands(guide, process.argv[2]);
