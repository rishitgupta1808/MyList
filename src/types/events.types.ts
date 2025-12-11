// Simple event types
export interface ItemAddedEvent {
    type: 'ItemAdded';
    userId: string;
    contentId: string;
    addedAt: Date;
}

export interface ItemRemovedEvent {
    type: 'ItemRemoved';
    userId: string;
    contentId: string;
    removedAt: Date;
}

export type MyListEvent = ItemAddedEvent | ItemRemovedEvent;
