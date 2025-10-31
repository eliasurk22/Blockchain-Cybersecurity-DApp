let web3;
let mc;
let account;

async function init() {
    try {
        // ✅ Connect to wallet or local Ganache
        if (window.ethereum) {
            web3 = new Web3(window.ethereum);
            await window.ethereum.request({ method: "eth_requestAccounts" });
        } else {
            web3 = new Web3("http://127.0.0.1:8545");
            console.log("Connected to local Ganache RPC.");
        }

        // ✅ Get current account
        const accounts = await web3.eth.getAccounts();
        account = accounts[0];
        console.log("Active account:", account);

        // ✅ Load contract
        const response = await fetch("build/contracts/MusicCopyright.json");
        const contractData = await response.json();
        const networkId = await web3.eth.net.getId();
        const deployedNetwork = contractData.networks[networkId];

        if (!deployedNetwork) {
            alert("⚠️ Contract not deployed on this network!");
            return;
        }

        mc = new web3.eth.Contract(contractData.abi, deployedNetwork.address);
        console.log("✅ Contract loaded:", mc.options.address);

        // ✅ Enable buttons now that contract is ready
        document.getElementById("addSongBtn").disabled = false;
        document.getElementById("verifySongBtn").disabled = false;
        document.getElementById("result").textContent = "✅ Contract initialized successfully!";

        // ✅ Load existing songs
        await loadAllSongs();
    } catch (err) {
        console.error("Initialization error:", err);
        alert("Failed to initialize Web3 or load contract. Check console for details.");
    }
}

async function registerSong() {
    try {
        if (!mc) {
            alert("Contract not initialized yet! Please wait.");
            return;
        }

        const title = document.getElementById("songTitle").value.trim();
        const ipfsHash = document.getElementById("ipfsHash").value.trim();

        if (!title || !ipfsHash) {
            alert("Please enter both title and IPFS hash!");
            return;
        }

        await mc.methods.registerSong(title, ipfsHash).send({ from: account });
        document.getElementById("result").textContent = `✅ Song "${title}" registered successfully!`;

        await loadAllSongs();
    } catch (err) {
        console.error("Error registering song:", err);
        alert("Transaction failed! Check console for details.");
    }
}

async function verifySong() {
    try {
        if (!mc) {
            alert("Contract not initialized yet!");
            return;
        }

        const idInput = document.getElementById("songId").value.trim();

        // ✅ Validate the input
        if (!idInput || isNaN(idInput)) {
            alert("Enter a valid numeric Song ID!");
            return;
        }

        const id = parseInt(idInput); // ✅ Convert to number

        // ✅ Call the smart contract
        const song = await mc.methods.verifyOwnership(id).call();

        if (!song[0]) {
            alert("No song found with this ID!");
            return;
        }

        // ✅ Display the result
        document.getElementById("result").textContent =
            `🎵 Title: ${song[0]}\n👤 Owner: ${song[1]}\n🕒 Timestamp: ${new Date(song[2] * 1000).toLocaleString()}`;
    } catch (err) {
        console.error("Error verifying song:", err);
        alert("Could not verify song. Check console for details.");
    }
}

async function loadAllSongs() {
    try {
        if (!mc) return;
        const count = await mc.methods.songCount().call();
        const table = document.getElementById("songTable");
        table.innerHTML = "";

        if (count == 0) {
            table.innerHTML = `<tr><td colspan="4">No songs registered yet.</td></tr>`;
            return;
        }

        for (let i = 1; i <= count; i++) {
            const s = await mc.methods.verifyOwnership(i).call();
            const row = `<tr>
                <td>${i}</td>
                <td>${s[0]}</td>
                <td>${s[1]}</td>
                <td>${new Date(s[2] * 1000).toLocaleString()}</td>
            </tr>`;
            table.innerHTML += row;
        }
    } catch (err) {
        console.error("Error loading songs:", err);
    }
}

// ✅ Disable buttons until contract loads
window.addEventListener("load", () => {
    document.getElementById("addSongBtn").disabled = true;
    document.getElementById("verifySongBtn").disabled = true;
    init();
});
