# Day 68 – Concurrency & Background Jobs

## Overview

This project implements background job processing and concurrency management in the Addis Eats API using NestJS, BullMQ, Redis, and Worker Threads.

## 1. Background Jobs with BullMQ

### Order Notifications
- Added an order confirmation notification queue.
- Processes email notifications in the background.
- Uses 5 attempts with exponential backoff.
- Uses unique job IDs to prevent duplicate jobs.
- Tracks notification progress to prevent duplicate sending.

### Support Message Triage
- Added a support-triage queue.
- Classifies support messages asynchronously.
- Uses retry attempts and exponential backoff.

## 2. Worker Threads

Implemented two CPU endpoints:

- `GET /api/v1/cpu/blocking` – Runs a CPU-intensive task on the main thread.
- `GET /api/v1/cpu/worker` – Runs the task using a Worker Thread.

The Worker Thread keeps the main event loop more responsive.

## 3. Event Loop Monitoring

- Implemented event-loop delay monitoring.
- Logs mean and maximum delay every 10 seconds.
- Enables graceful application shutdown hooks.

## 4. Scheduled Jobs

- Added the weekly `orphan-sweep` scheduled job.
- Uses the `Africa/Addis_Ababa` timezone.
- Uses BullMQ for background processing.
- The cleanup operation is currently a placeholder.

## 5. Failure Handling and Testing

### Scenario 1: Mailer Failure
- Simulated a mailer failure.
- Confirmed that the job retried five times.
- Confirmed exponential backoff and failure logging.

### Scenario 2: Missing Customer
- Tested notification processing with a missing customer.
- Confirmed that the worker logs the error and retries the job.

### Scenario 3: Graceful Shutdown
- Stopped the NestJS application.
- Restarted the application successfully.

### Normal Notification Test
- Successfully created an order.
- Confirmed that the email was saved.
- Confirmed that the notification job completed.

## 6. Redis Outage Strategy

Redis is required for BullMQ job processing.

If Redis becomes unavailable:
- Background job operations may fail.
- Errors should be logged.
- Redis availability should be monitored.
- The application should recover when Redis becomes available again.

Redis outage recovery has not been fully tested.

## 7. Running the Project

Start Redis:

```bash
docker start addis-eats-redis
```

Start the NestJS application:

```bash
npm run start:dev
```

Run tests:

```bash
npm test
```

Build the application:

```bash
npm run build
```

## Technologies

- NestJS
- Node.js
- TypeScript
- BullMQ
- Redis
- Worker Threads
- Vitest