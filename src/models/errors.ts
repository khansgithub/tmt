type ErrorTypes =
    | 'DuplicateTaskIdError'
    | 'TaskDoesNotExist'
    | 'InvalidStatus'
    | 'InvalidPriority'
    | 'InvalidTaskId'
    | 'InvalidJSON'
    | 'FailedSave';

type StringFunction = (_: any) => string;

const ErrorMessages: Record<ErrorTypes, StringFunction> = {
    'DuplicateTaskIdError': (v => `Task with ${v} already exists.`),
    'TaskDoesNotExist': (v => `Task with ${v} does not exist.`),
    'InvalidStatus': (v => `${v} is not a valid status value.`),
    'InvalidPriority': (v => `${v} is not a valid priority value.`),
    'InvalidTaskId': (v => `${v} is not a valid task id.`),
    'InvalidJSON': (v => `Loaded JSON data is invalid: ${v}`),
    'FailedSave': (_ => `Failed to save tasks to file.`),
}

export class AppError extends Error {
    name: ErrorTypes;
    message: string;
    cause?: any;

    constructor(name: ErrorTypes, vars?: any, message?: string, cause?: any) {
        super();
        this.name = name;
        this.cause = cause;
        this.message = message || ErrorMessages[name](vars);
    }
}