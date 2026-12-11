export type EventArgs<Payload> = undefined extends Payload ? [payload?: Payload] : [payload: Payload];

export interface EventEmitter<Events extends object = Record<PropertyKey, unknown>> {
	emit: <Name extends keyof Events>(eventName: Name, ...args: EventArgs<Events[Name]>) => void;
	subscribe: <Name extends keyof Events>(eventName: Name, listener: (payload: Events[Name]) => void) => () => void;
}

/** Creates an isolated event bus. Events are delivered synchronously and are not replayed. */
export function createEventEmitter<Events extends object = Record<PropertyKey, unknown>>(): EventEmitter<Events> {
	const subscriptions = new Map<keyof Events, Set<(payload: unknown) => void>>();

	return {
		emit(eventName, ...[payload]) {
			const listeners = subscriptions.get(eventName);
			if (!listeners) return;

			// Snapshot the listeners so changes during dispatch only affect future emissions.
			for (const listener of [...listeners]) listener(payload);
		},
		subscribe<Name extends keyof Events>(eventName: Name, listener: (payload: Events[Name]) => void) {
			const listeners = subscriptions.get(eventName) ?? new Set<(payload: unknown) => void>();
			// The map erases the payload type; only emissions for this key reach this listener.
			const subscription = (payload: unknown) => listener(payload as Events[Name]);

			subscriptions.set(eventName, listeners);
			listeners.add(subscription);

			return () => {
				if (listeners.delete(subscription) && listeners.size === 0) subscriptions.delete(eventName);
			};
		},
	};
}
