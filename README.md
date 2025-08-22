# Micro-Frontends Communication Architecture

This project is a demonstration of a micro-frontend architecture using Angular, with a custom messaging system for inter-application communication. It includes a main application shell, several micro-frontend applications, a NestJS backend with Server-Side Rendering (SSR), and a mocked Oracle database service.

## Table of Contents

- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Applications](#running-the-applications)
- [Architecture](#architecture)
  - [Micro-Frontends](#micro-frontends)
  - [Communication](#communication)
    - [Messaging Service](#messaging-service)
    - [State Synchronization](#state-synchronization)
- [Usage Examples](#usage-examples)
  - [Using `<lib-messaging>`](#using-lib-messaging)
  - [State Synchronization with `interopSignal`](#state-synchronization-with-interopsignal)
  - [State Synchronization with `interopSubject`](#state-synchronization-with-interopsubject)
  - [Other Messaging Methods](#other-messaging-methods)
- [Backend and SSR](#backend-and-ssr)
- [Available Scripts](#available-scripts)

## Project Structure

This repository is a monorepo containing several Angular applications and libraries within the `projects/` directory:

-   **`main`**: The main application shell that runs on `http://localhost:4200`. It is responsible for loading and displaying the micro-frontend applications.
-   **`core`**: A micro-frontend application that runs on `http://localhost:4201`.
-   **`forms`**: A micro-frontend application that runs on `http://localhost:4202`. It contains examples of components that communicate with the main application.
-   **`backend`**: A NestJS application that runs on `http://localhost:4203`. It provides a REST API at the `/api` endpoint and is configured for Server-Side Rendering (SSR) of the Angular application.
-   **`messaging`**: A custom Angular library that provides the core communication mechanism between the micro-frontends.
-   **`dtos`**: An Angular library for Data Transfer Objects, used to share data models between the frontend and backend.

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (v20.x or later)
-   [npm](https://www.npmjs.com/) (v10.x or later)

### Running the Applications

To run all the applications concurrently, use the following command:

```bash
npm start
```

This will start the following applications:

-   **Main App**: `http://localhost:4200`
-   **Core App**: `http://localhost:4201`
-   **Forms App**: `http://localhost:4202`
-   **Backend App**: `http://localhost:4203`

## Architecture

### Micro-Frontends

The project follows a micro-frontend architecture where the `main` application acts as a container or "shell". The other applications (`core`, `forms`, `backend`) are loaded into iframes within the main application using the custom `<lib-messaging>` component.

The routing in the `main` application is configured to load the appropriate micro-frontend based on the URL.

### Communication

Communication between the micro-frontends is handled by the custom `messaging` library. This library uses the `window.postMessage` API to send messages between the main application and the iframes.

#### Messaging Service

The `MessagingService` is the core of the communication system. It provides two main communication patterns:

1.  **Publish/Subscribe**: The `dispatch` and `subscribe` methods allow for event-based communication between applications.
2.  **Request/Response (RPC)**: The `invoke` and `define` methods allow for remote procedure calls, enabling one application to call a function in another and receive a response.

#### State Synchronization

To simplify state management across micro-frontends, the `messaging` library provides two custom wrappers:

-   **`interopSignal`**: A wrapper around Angular Signals that keeps the signal's value synchronized across all applications.
-   **`interopSubject`**: A wrapper around RxJS BehaviorSubjects that provides similar synchronization capabilities.

These wrappers allow for a reactive and decoupled way to share state between the main application and the micro-frontends.

## Usage Examples

### Using `<lib-messaging>`

The `<lib-messaging>` component is the entry point for rendering a micro-frontend. It's a wrapper around an `<iframe>` that takes a `src` attribute.

**`main` application's router:**

```typescript
// projects/main/src/app/app.routes.ts
export const routes: Routes = [
    // ...
    { title: 'Forms', path: 'forms', component: MicroFrontend, data: { url: 'http://localhost:4202' } },
    // ...
];
```

**`main` application's component:**

```typescript
// projects/main/src/app/micro-frontend/micro-frontend.ts
@Component({
  selector: 'app-micro-frontend',
  imports: [Messaging], // Messaging is the <lib-messaging> component
  template: '<lib-messaging [src]="url()" />',
})
export class MicroFrontend {
  url = input(''); // The URL is passed from the router
}
```

### State Synchronization with `interopSignal`

The `interopSignal` function is a wrapper around Angular's `signal` that allows you to share state across micro-frontends. When you update the signal in one application, the change is automatically propagated to all other applications that are using the same signal (i.e., the same channel name).

**1. In the `main` application, create the main signal:**

```typescript
// In a component in the main application
import { interopSignal } from '@interop-messaging';

@Component({
  // ...
})
export class MainComponent {
  // The `main: true` option designates this as the primary signal instance
  title = interopSignal('MAIN.title', 'Default Title', { main: true });

  updateTitle() {
    this.title.set('New Title from Main App');
  }
}
```

**2. In the `forms` micro-frontend, subscribe to the signal:**

```typescript
// projects/forms/src/app/card/card.ts
import { interopSignal } from '@interop-messaging';

@Component({
  // ...
})
export class Card {
  // This will automatically be updated when the signal in the main app changes
  title = interopSignal('MAIN.title', '');
}
```

### State Synchronization with `interopSubject`

The `interopSubject` function works similarly to `interopSignal`, but it's a wrapper around an RxJS `BehaviorSubject`. This is useful if you are using RxJS in your application and want to share streams of data.

**1. In the `main` application, create the main subject:**

```typescript
// In a service or component in the main application
import { interopSubject } from '@interop-messaging';

export class UserService {
  // The `main: true` option designates this as the primary subject instance
  user = interopSubject('USER.data', { name: 'Guest' }, { main: true });

  login() {
    this.user.set({ name: 'John Doe' });
  }
}
```

**2. In a micro-frontend, subscribe to the subject's observable:**

```typescript
// In a component in a micro-frontend
import { interopSubject } from '@interop-messaging';
import { Observable } from 'rxjs';

@Component({
  // ...
})
export class UserProfileComponent {
  user$: Observable<any>;

  constructor() {
    // You can subscribe to the observable as you would with a regular subject
    this.user$ = interopSubject('USER.data', { name: 'Guest' }).asObservable();
  }
}
```

### Other Messaging Methods

-   **`dispatch(channel: string, payload: T)`**: Sends a one-way message on a specific channel. This is a "fire-and-forget" mechanism.
-   **`subscribe(channel: string, callback)`**: Listens for messages on a specific channel. The callback is executed every time a message is dispatched to that channel.
-   **`invoke(channel: string, params: T)`**: Sends a message on a channel and returns a `Promise` that resolves with a response. This is used for request/response communication.
-   **`define(channel: string, callback)`**: Defines a handler for an `invoke` call on a specific channel. The return value of the callback is sent back as the response to the `invoke` call.

## Backend and SSR

The `backend` application is a NestJS application that serves two purposes:

1.  **REST API**: It provides a REST API at the `/api` endpoint. The `OracleService` is used to fetch data, and it is currently mocked for development purposes.
2.  **Server-Side Rendering (SSR)**: It is integrated with Angular SSR to pre-render the Angular application on the server, which can improve performance and SEO.

## Available Scripts

-   `npm start` or `npm run start:all`: Runs all applications concurrently.
-   `npm run build:all`: Builds all applications and libraries.
-   `npm run serve:ssr:backend`: Runs the pre-built server-side rendered application.
-   `npm test`: Runs unit tests for all applications.
