import { deployCommands } from "@prydwen-build-bots/discord-bot";
import { guide } from "./guide";

await deployCommands(guide, process.argv[2]);
