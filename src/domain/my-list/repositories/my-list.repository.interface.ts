import { MyList, MyListEntity } from '../entities/my-list.entity';

export interface IMyListRepository {
    findByUserId(userId: string): Promise<MyListEntity | null>;
    save(myList: MyList): Promise<void>;
    delete(userId: string): Promise<void>;
}

