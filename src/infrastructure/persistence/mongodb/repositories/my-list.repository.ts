import { IMyListRepository } from '@domain/my-list/repositories/my-list.repository.interface';
import { MyList, MyListEntity } from '@domain/my-list/entities/my-list.entity';
import { MyListItemVO } from '@domain/my-list/value-objects/my-list-item.vo';
import { MyListModel } from '../schemas/my-list.schema';
import { env } from '@config/env';

/**
 * MongoDB implementation of IMyListRepository
 * Handles persistence of MyList domain entities
 */
export class MyListRepository implements IMyListRepository {
    private readonly maxListSize: number;

    constructor() {
        this.maxListSize = env.MAX_LIST_SIZE || 500;
    }

    async findByUserId(userId: string): Promise<MyListEntity | null> {
        const doc = await MyListModel.findOne({ userId }).lean();

        if (!doc) {
            return null;
        }

        // Convert persistence model to domain entity
        const items = doc.items.map((item: any) =>
            new MyListItemVO(item.contentId, new Date(item.addedAt))
        );

        return MyListEntity.fromPersistence(
            { userId: doc.userId, items },
            this.maxListSize
        );
    }

    async save(myList: MyList): Promise<void> {
        const plainObject = myList instanceof MyListEntity ? myList.toJSON() : myList;

        await MyListModel.findOneAndUpdate(
            { userId: plainObject.userId },
            {
                userId: plainObject.userId,
                items: plainObject.items,
            },
            { upsert: true, new: true }
        );
    }

    async delete(userId: string): Promise<void> {
        await MyListModel.deleteOne({ userId });
    }
}

