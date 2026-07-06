const pets = [
    { id: "buddy", name: "Buddy", species: "Dog", breed: "Golden Retriever", age: "2 years", location: "Lahore", image: "images/dog-buddy.jpg", description: "Friendly and energetic, loves playing fetch and long walks." },
    { id: "luna", name: "Luna", species: "Cat", breed: "Persian Cat", age: "1 year", location: "Karachi", image: "images/cat-luna.jpg", description: "Calm and affectionate, perfect lap cat for quiet homes." },
    { id: "rocky", name: "Rocky", species: "Dog", breed: "German Shepherd", age: "3 years", location: "Islamabad", image: "images/dog-rocky.jpg", description: "Loyal and intelligent, great with families and kids." },
    { id: "milo", name: "Milo", species: "Cat", breed: "Siamese", age: "6 months", location: "Lahore", image: "images/cat-milo.jpg", description: "Playful kitten with striking blue eyes and a curious spirit." },
    { id: "daisy", name: "Daisy", species: "Dog", breed: "Labrador Mix", age: "4 years", location: "Karachi", image: "images/dog-daisy.jpg", description: "Gentle soul who gets along with everyone, including other pets." },
    { id: "whiskers", name: "Whiskers", species: "Cat", breed: "Maine Coon", age: "2 years", location: "Rawalpindi", image: "images/cat-whiskers.jpg", description: "Majestic and fluffy, enjoys sunny windowsills and gentle pets." },
    { id: "max", name: "Max", species: "Dog", breed: "Beagle", age: "1 year", location: "Faisalabad", image: "images/dog-max.jpg", description: "Adventurous nose-on-the-ground explorer, always ready for a walk." },
    { id: "cleo", name: "Cleo", species: "Cat", breed: "British Shorthair", age: "3 years", location: "Multan", image: "images/cat-cleo.jpg", description: "Independent yet loving, ideal for busy professionals." },
    { id: "charlie", name: "Charlie", species: "Dog", breed: "Poodle", age: "5 years", location: "Islamabad", image: "images/dog-charlie.jpg", description: "Smart and hypoallergenic, trained and ready for a new home." }
];

function getPetById(id) {
    return pets.find(p => p.id === id);
}

function getAllPets() {
    return pets;
}

function filterPets({ species = "", query = "" }) {
    const q = query.toLowerCase().trim();
    return pets.filter(pet => {
        const matchSpecies = !species || species === "Any Species" || pet.species === species;
        const matchQuery = !q ||
            pet.name.toLowerCase().includes(q) ||
            pet.breed.toLowerCase().includes(q) ||
            pet.location.toLowerCase().includes(q);
        return matchSpecies && matchQuery;
    });
}
