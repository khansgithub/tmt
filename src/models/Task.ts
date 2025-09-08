import chalk, { ChalkInstance } from "chalk";
import { AppError } from "./errors";

export enum Priority {
	LOW = 'low',
	MEDIUM = 'medium',
	HIGH = 'high'
}

export const PriorityColours: Record<Priority, string> = {
	[Priority.LOW]: chalk.green(Priority.LOW),
	[Priority.MEDIUM]: chalk.yellow(Priority.MEDIUM),
	[Priority.HIGH]: chalk.red(Priority.HIGH),
}

export enum Status {
	PENDING = 'pending',
	COMPLETED = 'completed'
}

interface Seriliasable{
	toJson?: any
}

export type SerialisedTasks = {
    id: number,
    tasks: TaskType[]
}

export interface TaskType extends Seriliasable {
	id: number;
	title: string;
	priority: Priority;
	status: Status;
	created_at: string;
	completed_at: string | null;
}

export class Task implements TaskType {
	id: number;
	title: string;
	priority: Priority;
	status: Status;
	created_at: string;
	completed_at: string | null;

	constructor(title: string, priority: string) {
		this.id = NaN;
		this.title = title.trim();
		this.priority = priority as Priority;
		this.status = Status.PENDING;
		this.created_at = new Date().toISOString();
		this.completed_at = null;
	}

	toJson(): TaskType {
		return {
			id: this.id,
			title: this.title,
			completed_at: this.completed_at,
			created_at: this.created_at,
			priority: this.priority,
			status: this.status,
		}
	}
}