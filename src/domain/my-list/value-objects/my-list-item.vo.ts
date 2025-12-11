export class MyListItemVO {
    constructor(
        public readonly contentId: string,
        public readonly addedAt: Date
    ) {
        this.validate();
    }

    private validate(): void {
        if (!this.contentId || this.contentId.trim().length === 0) {
            throw new Error('Content ID cannot be empty');
        }

        if (!(this.addedAt instanceof Date) || isNaN(this.addedAt.getTime())) {
            throw new Error('Invalid date for addedAt');
        }
    }

    static create(contentId: string, addedAt?: Date): MyListItemVO {
        return new MyListItemVO(contentId, addedAt || new Date());
    }

    toJSON(): { contentId: string; addedAt: Date } {
        return {
            contentId: this.contentId,
            addedAt: this.addedAt,
        };
    }

    equals(other: MyListItemVO): boolean {
        return this.contentId === other.contentId;
    }
}
