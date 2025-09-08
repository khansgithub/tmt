import * as fs from 'fs';
import * as path from 'path';
import { TaskManager } from './models/TaskManager';
import { AppError } from './models/errors';
import { SerialisedTasks } from './models/Task';

const FILENAME = "tasks.json"
const DATA_FILE = path.join(process.cwd(), FILENAME);

export class FileUtils {

    static fileExists(): boolean {
        return fs.existsSync(DATA_FILE);
    }

    static makeFile() {
        fs.writeFileSync(DATA_FILE, JSON.stringify(TaskManager.instance));
    }

    static loadFile(): SerialisedTasks {
        try {
            if (!this.fileExists()) {
                this.makeFile();
                return { tasks: [], id: 0 }
            }
            const data = fs.readFileSync(DATA_FILE, 'utf-8');
            if (data.length == 0) return { tasks: [], id: 0 }

            const parsed = JSON.parse(data);
            if (!parsed || !["id", "tasks"].every(k => k in parsed)) {
                throw new AppError("InvalidJSON", parsed);
            }

            return {
                tasks: parsed.tasks,
                id: parsed.id
            };

        } catch (error) {
            if (error instanceof SyntaxError) {
                throw new AppError("InvalidJSON", undefined, `Could not parse JSON in ${FILENAME}`);
            }
            throw error;
        }
    }

    static writeFile(manager: TaskManager) {
        try {
            fs.writeFileSync(DATA_FILE, JSON.stringify(manager));
        } catch (error) {
            throw new AppError("FailedSave", undefined, undefined, error);
        }
    }

    static getDataFilePath(): string {
        return DATA_FILE;
    }
}