import { arrayRemove, collection, query, where, getDocs, getFirestore, updateDoc, arrayUnion, runTransaction, serverTimestamp, increment } from "firebase/firestore";
import { app } from '../lib/firebase';

const db = getFirestore(app);

export async function urlToFile(imageUrl, fileName = 'image.jpg', mimeType = 'image/jpeg') {
    console.log("123", imageUrl);

    const response = await fetch(imageUrl);

    // Since `no-cors` mode returns an opaque response, we can't directly access the blob
    if (!response || response.type === 'opaque') {
        console.error("Failed to fetch the image due to CORS restrictions.");
        return null;
    }

    const blob = await response.blob();
    return new File([blob], fileName, { type: mimeType });
}


async function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            // The result is a data URL (e.g., "data:image/png;base64,...")
            // We split on ',' to get just the base64 part
            const base64String = reader.result.split(',')[1];
            resolve(base64String);
        };
        reader.onerror = (error) => {
            reject(error);
        };
        reader.readAsDataURL(blob);
    });
}

async function addUserMetadataByEmail(email, ip, timestamp, location, newSku) {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            throw new Error('User with the given email not found');
        }

        const userDoc = querySnapshot.docs[0];
        const userRef = userDoc.ref;

        await runTransaction(db, async (transaction) => {
            const docSnap = await transaction.get(userRef);
            const userData = docSnap.data();
            const existingMetadata = userData.metadata || {};
            const updatedSkuArray = existingMetadata.productSku || [];

            if (!updatedSkuArray.includes(newSku)) {
                updatedSkuArray.push(newSku);
            }

            const updatedMetadata = {
                ip,
                location,
                timestamp: timestamp,
                productSku: updatedSkuArray
            };

            transaction.update(userRef, { metadata: updatedMetadata });
        });

        console.log('Metadata added successfully');
    } catch (error) {
        console.error('Error adding metadata:', error.message);
    }
}

export const sendImageUrlToBackend = async (imgdata, user, timestamp, ip, location, productURL, category) => {
    let apiUrl = process.env.NEXT_PUBLIC_backend;
    // Ensure apiUrl ends with '/tryon-demo/'
    if (apiUrl) {
        apiUrl = apiUrl.replace(/\/+$/, ''); // Remove trailing slashes
        apiUrl = apiUrl + '/tryon/';
    }
    console.log("apiUrl", apiUrl);

    if (user && imgdata) {
        try {
            const q = query(collection(db, "users"), where("email", "==", user.email));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                const userData = querySnapshot.docs[0].data();
                const formData = new FormData();

                let clothingType;
                if (category === 'Tops') {
                    clothingType = 'upper_body';
                } else if (category === 'Bottoms') {
                    clothingType = 'lower_body';
                } else {
                    clothingType = 'dresses';
                }

                formData.append('clothing_type', clothingType);
                formData.append('model_type', 'viton_hd');
                formData.append('inference_steps', 30);
                formData.append('guidance_scale', 2.5);
                formData.append('seed', 42);
                formData.append('preprocess_garment', false);

                formData.append('timestamp', timestamp);
                formData.append('ip', ip);
                formData.append('location', location);
                formData.append('SKU', extractSKU(imgdata));

                addUserMetadataByEmail(user.email, ip, timestamp, location, extractSKU(imgdata));

                formData.append('garment', imgdata);

                const fallbackImage = 'https://res.cloudinary.com/djzvspy6w/image/upload/v1742644667/pic2_b221jh.jpg';
                const profilePhotoUrl =
                    userData.profilePhoto?.blurDataURL
                        ? fallbackImage
                        : userData.profilePhoto || fallbackImage;

                formData.append('human', await urlToFile(profilePhotoUrl));

                const queryParams = new URLSearchParams({
                    garment: imgdata,
                    clothing_type: clothingType
                });

                const result = await fetch(`${apiUrl}?${queryParams.toString()}`, {
                    method: 'POST',
                    body: formData,
                });

                console.log(result);

                if (result.status === 200) {
                    const imgblob = await result.blob();
                    const url = await handleBlobUpload(imgblob);

                    console.log(url);

                    let oldImage = userData.profilePhoto?.blurDataURL
                        ? fallbackImage
                        : userData.profilePhoto || fallbackImage;

                    await addHistory(user.email, url, productURL, oldImage, category);
                    // decrementTryOn(user.email);
                    return url;

                } else if (result.status === 400) {
                    throw new Error('Invalid file format or processing error');
                } else if (result.status === 422) {
                    const errorData = await result.json();
                    throw new Error(errorData.detail[0].msg);
                } else {
                    throw new Error(`An unexpected error occurred with status: ${result.status}`);
                }
            } else {
                console.error("No user document found for this email");
            }
        } catch (error) {
            console.error('Error:', error);
            throw error;
        }
    }
};

export async function extractRetailer(url) {
    try {
        const urlObj = new URL(url);
        const hostname = urlObj.hostname;
        // Remove www. if present and get the first part of the domain
        const retailer = hostname.replace('www.', '').split('.')[0];
        return retailer.charAt(0).toUpperCase() + retailer.slice(1);
    } catch (error) {
        console.error('Error extracting retailer:', error);
        return 'Unknown';
    }
}

export async function addHistory(email, generatedimgurl, producturl, oldImage, category) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);
    console.log("addHistory")
    console.log(generatedimgurl, producturl, oldImage, category);
    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document
    const retailer = producturl && producturl !== "no-url" ? await extractRetailer(producturl) : "Manual Upload";

    console.log("generatedimgurl:", generatedimgurl);
    console.log("producturl:", producturl);
    console.log("oldImage:", oldImage);
    console.log("category:", category);
    console.log("retailer:", retailer);
    console.log("timestamp:", new Date());


    await updateDoc(userDoc.ref, { // Use userDoc.ref to update the document
        history: arrayUnion({
            generatedimgurl,
            producturl,
            oldImage,
            category,
            retailer,
            timestamp: new Date() // Use client-side timestamp instead of serverTimestamp()
        }),
    });

    console.log('History added successfully');
}


export async function handleBlobUpload(blob) {
    try {
        console.log("Received blob:", blob);

        // Create a proper file from the blob with a filename
        const fileName = `${Date.now()}.${blob.type.split('/')[1] || 'jpg'}`;
        const file = new File([blob], fileName, { type: blob.type });

        // Create new FormData for the upload
        const uploadFormData = new FormData();
        uploadFormData.append('image', file);

        // Debug - log the contents of the FormData
        for (let pair of uploadFormData.entries()) {
            console.log(`FormData field: ${pair[0]}, value type: ${typeof pair[1]}, is File: ${pair[1] instanceof File}`);
            if (pair[1] instanceof File) {
                console.log(`File name: ${pair[1].name}, size: ${pair[1].size}, type: ${pair[1].type}`);
            }
        }

        // Upload the image to the /api/upload endpoint
        console.log("Sending request to:", '/api/upload');
        const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: uploadFormData,
        });

        console.log("Upload response status:", uploadResponse.status);

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            console.error("Upload response error:", errorText);
            throw new Error(`Upload failed with status: ${uploadResponse.status}, response: ${errorText}`);
        }

        const data = await uploadResponse.json();
        console.log('Image uploaded successfully:', data);
        return data.url;
    } catch (error) {
        console.error('Error in handleBlobUpload:', error);
        throw error;
    }
}

function extractSKU(url) {
    // Match the alphanumeric SKU pattern after the last slash or hyphen
    const regex = /(?:\/|\-)([A-Za-z0-9]{6,})(?=\s*($|\/))/;

    const match = url.match(regex);
    if (match) {
        return match[1]; // Return the first capturing group (the SKU)
    } else {
        return null; // Return null if no SKU found
    }
}

export async function addFavorite(email, imgurl, producturl, category) {
    console.log(email, imgurl, producturl, category);

    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document

    await updateDoc(userDoc.ref, { // Use userDoc.ref to update the document
        favorite: arrayUnion({ imgurl, producturl, category }),
    });

    console.log('Favorite added successfully');
}

export async function removeFavorite(email, imgurl, producturl, category) {
    console.log(producturl, imgurl, category);

    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document

    await updateDoc(userDoc.ref, { // Use userDoc.ref to update the document
        favorite: arrayRemove({ imgurl, producturl, category }) // Include all fields in the object to ensure exact match
    });

    console.log('Favorite removed successfully');
}

export async function getFavoritesByEmail(email) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return [];
    }

    const userData = querySnapshot.docs[0].data(); // Get user document data
    return userData.favorite || []; // Access favorites from userData
}


export async function getHistoryByEmail(email) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return [];
    }

    const userData = querySnapshot.docs[0].data(); // Get user document data
    return userData.history || []; // Access history from userData
}


export async function setTryOn(email, value) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document

    try {
        await updateDoc(userDoc.ref, {
            tryon: value // Set the subscription value
        });

        console.log('Subscription value set successfully');
    } catch (error) {
        console.error('Error setting subscription value:', error);
    }
}

export async function decrementTryOn(email) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document
    const currentTryOnValue = userDoc.data().tryon; // Get the current tryon value from the document

    if (currentTryOnValue === undefined) {
        console.error('No tryon field found in the user document');
        return;
    }

    const decrementAmount = 1; // Define the decrement value, this could be based on some condition or logic

    try {
        await updateDoc(userDoc.ref, {
            tryon: increment(-decrementAmount) // Decrease the tryon value by the decrementAmount
        });

        console.log('Tryon value decremented successfully');
    } catch (error) {
        console.error('Error decrementing tryon value:', error);
    }
}

export async function getTryOn(email) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return null;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document
    return userDoc.data().tryon; // Return the tryon value
}

export async function getAccountType(email) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return null;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document
    return userDoc.data().accountType; // Return the account type
}

export async function updateAccountType(email, newAccountType) {
    const db = getFirestore();
    const userRef = collection(db, 'users');
    const q = query(userRef, where('email', '==', email));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.error('No user found with this email:', email);
        return;
    }

    const userDoc = querySnapshot.docs[0]; // Get the first matching document

    try {
        await updateDoc(userDoc.ref, {
            accountType: newAccountType // Set the new account type
        });

        console.log('Account type updated successfully');
    } catch (error) {
        console.error('Error updating account type:', error);
    }
}

// { src: '/pic1.jpeg', alt: 'Image 1', loaded: true  },
//     { src: '/pic2.jpeg', alt: 'Image 2', loaded: true  },
//     { src: '/pic3.jpeg', alt: 'Image 3', loaded: true  },
//     { src: '/pic4.jpeg', alt: 'Image 4', loaded: true  },
//     { src: '/pic5.jpeg', alt: 'Image 5', loaded: true  },
//     { src: '/pic6.jpeg', alt: 'Image 6', loaded: false  },