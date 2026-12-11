import { useEffect, useRef, useState } from "react";
import { createEventEmitter, type EventEmitter } from "../helper/event-emitter";

type AnyEvents = Record<PropertyKey, unknown>;

export interface UseEventEmitterResult<Events extends object> {
	emit: EventEmitter<Events>["emit"];
	/** Call at the top level of the subscribing component or hook. Unsubscribes automatically on unmount. */
	on: <Name extends keyof Events>(eventName: Name, listener: (payload: Events[Name]) => void) => void;
}

/**
 * Creates an `EventEmitter` that stays stable across re-renders.
 * Share it through props or Context so distant components can notify each other.
 */
export function useEventEmitter<Events extends object = AnyEvents>(): UseEventEmitterResult<Events> {
	const [event$] = useState<UseEventEmitterResult<Events>>(() => {
		const { emit, subscribe } = createEventEmitter<Events>();

		return {
			emit,
			on: function useOn<Name extends keyof Events>(eventName: Name, listener: (payload: Events[Name]) => void) {
				const listenerRef = useRef(listener);

				// An interrupted render must not replace the active listener.
				useEffect(() => {
					listenerRef.current = listener;
				}, [listener]);

				useEffect(() => subscribe(eventName, (payload) => listenerRef.current(payload)), [subscribe, eventName]);
			},
		};
	});

	return event$;
}
