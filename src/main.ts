import { cli_app } from './cli';
import { AppError } from './models/errors';

async function main() {
    try {
        const program = cli_app();
        await program.parseAsync(process.argv);
    } catch (error) {
        if (error instanceof AppError) {
            console.error('App error:', error);
        } else {
            console.error('An unexpected error occurred:', error);
        }
    } finally {
        process.exit(1);
    }
}

// process.on('unhandledRejection', (reason, promise) => {
//     console.error('Unhandled Rejection', promise, reason);
//     process.exit(1);
// });

// process.on('uncaughtException', (error) => {
//     console.error('Uncaught Exception', error);
//     process.exit(1);
// });

if (require.main === module) {
    main();
}