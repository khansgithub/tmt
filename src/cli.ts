import { Command } from 'commander';
import chalk from 'chalk';
import { Priority, PriorityColours, Status, Task } from './models/Task';
import { TaskManager } from './models/TaskManager';
import { AppError } from './models/errors';

export function cli_app(): Command {
    const program = new Command();
    const manager = TaskManager.instance;
    const _priority_values = [Object.values(Priority).join(", ")];
    const _status_values = [Object.values(Priority).join(", ")];
    const tm = TaskManager.instance;

    program
        .name('task managemant tool');

    program
        .command('add')
        .description('Add a new task')
        .argument('<title>', 'Task title')
        .option('-p, --priority <priority>', `Task priority (${_priority_values})`, Priority.MEDIUM)
        .action((title: string, options: { priority: string }) => {
            try {
                const task = tm.addTask(title, options.priority);
                debugger;
                console.log(chalk.green('✔️ Task added successfully!'));
                console.log(`ID: ${task.id}`);
                console.log(`Title: ${task.title}`);
                console.log(`Priority: ${PriorityColours[task.priority]}`);
                console.log(`Status: ${task.status}`);
            } catch (error) {
                console.error(chalk.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
                process.exit(1);
            }
        });

    program
        .command('list')
        .description('List tasks')
        .option('-s, --status <status>', `Filter by status ${_status_values}`)
        .option('-p, --priotiy <priotiy>', `Filter by priotiy ${_priority_values}`)
        .action((options: { status?: string, priority?: string }) => {
            try {
                const tasks = manager.listTasks(options.status, options.priority);

                if (tasks.length === 0) {
                    console.log(chalk.yellow('No tasks found.'));
                    return;
                }
                
                console.log("")
                console.log(chalk.bold('Tasks:'));
                console.log(chalk.gray('─'.repeat(10)));

                tasks.forEach(task => {
                    const icon = task.status === Status.COMPLETED ? '✔️ ' : '⏳';
                    const chalk_logger = task.status === Status.COMPLETED ? chalk.green : chalk.yellow;
                    const priority_colour = PriorityColours[task.priority];

                    console.log(`${icon} [${task.id}] ${task.title}`);
                    console.log(`Priority: ${priority_colour} | Created: ${formatDate(task.created_at)}`);
                    console.log(`Status: ${chalk_logger(task.status)}`);

                    if (task.completed_at) console.log(`Completed: ${formatDate(task.completed_at)}`);
                    console.log();
                });

            } catch (error) {
                console.error(chalk.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`));
                process.exit(1);
            }
        });

    // Complete command
    program
        .command('complete')
        .description('Set the task to complete')
        .argument('<id>', 'Task ID')
        .action((id: string) => {
            try {
                const task_id = parseInt(id, 10);
                if (isNaN(task_id)) {
                    throw new AppError('InvalidTaskId', "Task ID number must be a digit.");
                }

                const completed: boolean = manager.completeTask(task_id);
                if (completed) {
                    console.log(chalk.green('✔️ Task completed!'));
                } else {
                    console.log(chalk.green('👍 Task is already completed.'));
                }
                console.log(`${manager.getTask(task_id).title}`);
            } catch (error) {
                console.error(chalk.red(`Error: ${error instanceof AppError ? error.message : 'Unknown error'}`));
                process.exit(1);
            }
        });

    // Delete command
    program
        .command('delete')
        .description('Delete a task')
        .argument('<id>', 'Task ID')
        .action((id: string) => {
            try {
                const task_id = parseInt(id, 10);
                if (isNaN(task_id)) {
                    throw new AppError('InvalidTaskId','Task ID number must be a digit');
                }

                const task = manager.removeTask(task_id);
                console.log(chalk.red('❌ Task deleted:'));
                console.log(task.title);
            } catch (error) {
                console.error(chalk.red(`Error: ${error instanceof AppError ? error.message : 'Unknown error'}`));
                process.exit(1);
            }
        });

    return program;
}


function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}