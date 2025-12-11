import { MyListItemVO } from '../value-objects/my-list-item.vo';

export interface MyList {
    userId: string;
    items: MyListItemVO[];
}

export class MyListEntity implements MyList {
    private readonly _items: MyListItemVO[];
    private readonly maxListSize: number;

    constructor(
        public readonly userId: string,
        items: MyListItemVO[] = [],
        maxListSize: number = 500
    ) {
        this._items = [...items];
        this.maxListSize = maxListSize;
        this.validate();
    }

    get items(): MyListItemVO[] {
        return [...this._items];
    }

    private validate(): void {
        if (!this.userId || this.userId.trim().length === 0) {
            throw new Error('User ID cannot be empty');
        }
    }

    addItem(item: MyListItemVO): void {
        if (this.hasItem(item.contentId)) {
            throw new Error(`Item ${item.contentId} already exists in the list`);
        }

        if (this._items.length >= this.maxListSize) {
            throw new Error(`List has reached maximum size of ${this.maxListSize} items`);
        }

        this._items.push(item);
    }

    removeItem(contentId: string): void {
        const index = this._items.findIndex(item => item.contentId === contentId);

        if (index === -1) {
            throw new Error(`Item ${contentId} not found in the list`);
        }

        this._items.splice(index, 1);
    }

    hasItem(contentId: string): boolean {
        return this._items.some(item => item.contentId === contentId);
    }

    itemCount(): number {
        return this._items.length;
    }

    static create(userId: string, maxListSize?: number): MyListEntity {
        return new MyListEntity(userId, [], maxListSize);
    }

    static fromPersistence(props: MyList, maxListSize?: number): MyListEntity {
        return new MyListEntity(props.userId, props.items, maxListSize);
    }

    toJSON(): MyList {
        return {
            userId: this.userId,
            items: this._items,
        };
    }
}
