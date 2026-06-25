const { ethers, network } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    const tokenName = process.env.TOKEN_NAME || "Advanced Token";
    const tokenSymbol = process.env.TOKEN_SYMBOL || "ADV";
    const tokenDecimals = Number(process.env.TOKEN_DECIMALS || 18);
    const tokenCap = ethers.parseUnits(process.env.TOKEN_CAP || "100000000", tokenDecimals);
    const admin = process.env.ADMIN_ADDRESS || deployer.address;

    console.log(`Deploying AdvancedToken to ${network.name}...`);
    console.log(`Deployer: ${deployer.address}`);
    console.log(`Admin: ${admin}`);

    const AdvancedToken = await ethers.getContractFactory("AdvancedToken");
    const token = await AdvancedToken.deploy(tokenName, tokenSymbol, tokenDecimals, tokenCap, admin);

    await token.waitForDeployment();

    const tokenAddress = await token.getAddress();
    console.log(`AdvancedToken deployed at: ${tokenAddress}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
