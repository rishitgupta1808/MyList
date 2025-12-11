import mongoose from 'mongoose';
import { env } from '../src/config/env';
import { MyListModel } from '../src/infrastructure/persistence/mongodb/schemas/my-list.schema';
import { MovieModel } from '../src/infrastructure/persistence/mongodb/schemas/movie.schema';
import { TVShowModel } from '../src/infrastructure/persistence/mongodb/schemas/tv-show.schema';

async function checkData() {
    await mongoose.connect(env.MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');

    // Check if the item was added
    const myListDoc = await MyListModel.findOne({ userId: 'test-user-123' }).lean();

    console.log('=== MyList Document ===');
    if (!myListDoc) {
        console.log('❌ No list found for test-user-123');
    } else {
        console.log(`✓ List found with ${myListDoc.items.length} items`);
        console.log(JSON.stringify(myListDoc, null, 2));
    }

    if (myListDoc && myListDoc.items && myListDoc.items.length > 0) {
        const contentId = myListDoc.items[0].contentId;
        console.log(`\n=== Looking for content with ID: "${contentId}" ===`);

        // Check movies
        const movie = await MovieModel.findById(contentId).lean();
        console.log(`Movie with _id="${contentId}":`, movie ? '✓ FOUND' : '❌ NOT FOUND');
        if (movie) {
            console.log(JSON.stringify({ _id: movie._id, title: movie.title }, null, 2));
        }

        // Check tvshows
        const tvshow = await TVShowModel.findById(contentId).lean();
        console.log(`TV Show with _id="${contentId}":`, tvshow ? '✓ FOUND' : '❌ NOT FOUND');
        if (tvshow) {
            console.log(JSON.stringify({ _id: tvshow._id, title: tvshow.title }, null, 2));
        }

        if (!movie && !tvshow) {
            console.log('\n⚠️  ISSUE FOUND: Content ID exists in MyList but not in movies or tvshows!');
        }
    }

    await mongoose.disconnect();
    console.log('\n✓ Disconnected');
}

checkData().catch(console.error);
