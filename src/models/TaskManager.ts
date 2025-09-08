import { FileUtils } from "../file";
import { AppError } from "./errors";
import { Priority, SerialisedTasks, Status, Task, TaskType } from "./Task";

function save(context: any, property_name: string, descriptor: PropertyDescriptor): any {
    const original = descriptor.value;
    descriptor.value = function (this: TaskManager, ...args: any[]) {
        const r = original.apply(this, args);
        FileUtils.writeFile(TaskManager.instance);
        return r;
    };
    return descriptor;
}

export class TaskManager {
    static _instance: TaskManager;
    private data: Map<number, TaskType> = new Map();
    private pk: number = 0;
    private constructor() {
        if (FileUtils.fileExists()){
            const loaded_data = FileUtils.loadFile();
            loaded_data.tasks.forEach(t => this.data.set(t.id, t));
            this.pk = loaded_data.id;
        }
        
    }

    static get instance(): TaskManager {
        if (!TaskManager._instance) {
            TaskManager._instance = new TaskManager();
        }

        return TaskManager._instance;
    }

    @save
    addTask(name: string, priority: Priority | string): Task {
        if (typeof priority === "string"){
            this._validate_priority(priority);
        }
        let _id = (this.pk++)
        if (this.data.has(_id)) {
            throw new AppError('DuplicateTaskIdError', _id);
        }
        let task = new Task(name, priority);
        task.id = _id;
        this.data.set(_id, task);
        return task;
    }

    @save
    removeTask(t: Required<Task> | number): TaskType {
        const task_id = typeof t === "number" ? t : t.id;
        const task = this.getTask(task_id);
        this.data.delete(task_id);
        return task;
    }

    @save
    completeTask(t: Required<Task> | number): boolean {
        const task_id = typeof t === "number" ? t : t.id;
        const task = this.getTask(task_id);
        if (task.status === Status.COMPLETED) {
            // Task is already complete
            return false;
        }
        task.status = Status.COMPLETED;
        task.completed_at = new Date().toISOString();
        return true;
    }

    getTask(task_id: number): TaskType {
        const r = this.data.get(task_id);
        if (!r) {
            throw new AppError('TaskDoesNotExist', task_id);
        }
        return r;
    }

    listTasks(status?: string, priority?: string): TaskType[] {
        if (status !== undefined && priority !== undefined) {
            this._validate_status(status);
            this._validate_priority(priority);
            return Array.from(this.data.values()).filter(t => t.status == status && t.priority == priority);
        }

        if (status) {
            this._validate_status(status);
            return Array.from(this.data.values()).filter(t => t.status == status);
        }

        if (priority) {
            this._validate_priority(priority);
            return Array.from(this.data.values()).filter(t => t.priority == priority);
        }
        return Array.from(this.data.values());
    }

    toJSON(): SerialisedTasks {
        return {
            id: this.pk,
            tasks: this.listTasks()
        };
    }

    private _validate_status(status: string): status is Status {
        if (!(Object.values(Status).includes(status as Status))) {
            throw new AppError('InvalidStatus', status)
        }
        return true;
    }

    private _validate_priority(priority: string): priority is Priority {
        if (!(Object.values(Priority).includes(priority as Priority))) {
            throw new AppError('InvalidPriority', priority)
        }
        return true;
    }

}