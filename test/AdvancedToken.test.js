const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AdvancedToken", function () {
    let token;
    let owner;
    let addr1;
    let addr2;
    let feeCollector;

    const NAME = "Advanced Token";
    const SYMBOL = "ADV";
    const DECIMALS = 18;
    const CAP = ethers.parseEther("100000000");

    beforeEach(async function () {
        [owner, addr1, addr2, feeCollector] = await ethers.getSigners();

        const AdvancedToken = await ethers.getContractFactory("AdvancedToken");
        token = await AdvancedToken.deploy(NAME, SYMBOL, DECIMALS, CAP, owner.address);
        await token.waitForDeployment();
    });

    describe("deployment", function () {
        it("sets token metadata and cap", async function () {
            expect(await token.name()).to.equal(NAME);
            expect(await token.symbol()).to.equal(SYMBOL);
            expect(await token.decimals()).to.equal(DECIMALS);
            expect(await token.cap()).to.equal(CAP);
        });

        it("assigns admin, minter, and pauser roles to the deployer admin", async function () {
            const DEFAULT_ADMIN_ROLE = await token.DEFAULT_ADMIN_ROLE();
            const MINTER_ROLE = await token.MINTER_ROLE();
            const PAUSER_ROLE = await token.PAUSER_ROLE();

            expect(await token.hasRole(DEFAULT_ADMIN_ROLE, owner.address)).to.equal(true);
            expect(await token.hasRole(MINTER_ROLE, owner.address)).to.equal(true);
            expect(await token.hasRole(PAUSER_ROLE, owner.address)).to.equal(true);
        });
    });

    describe("minting", function () {
        it("allows minters to mint tokens", async function () {
            const mintAmount = ethers.parseEther("1000");

            await token.mint(addr1.address, mintAmount);

            expect(await token.balanceOf(addr1.address)).to.equal(mintAmount);
        });

        it("rejects minting above the supply cap", async function () {
            await expect(token.mint(addr1.address, CAP + 1n)).to.be.revertedWith("AdvancedToken: cap exceeded");
        });

        it("rejects minting from accounts without the minter role", async function () {
            await expect(token.connect(addr1).mint(addr2.address, ethers.parseEther("1000"))).to.be.reverted;
        });
    });

    describe("transfers and fees", function () {
        beforeEach(async function () {
            await token.mint(addr1.address, ethers.parseEther("10000"));
            await token.connect(owner).setFeeCollector(feeCollector.address);
        });

        it("transfers without fee when fees are disabled", async function () {
            await token.connect(addr1).transfer(addr2.address, ethers.parseEther("100"));

            expect(await token.balanceOf(addr2.address)).to.equal(ethers.parseEther("100"));
            expect(await token.balanceOf(feeCollector.address)).to.equal(0n);
        });

        it("charges basis-point transfer fees when enabled", async function () {
            await token.setFeeEnabled(true);
            await token.connect(addr1).transfer(addr2.address, ethers.parseEther("100"));

            expect(await token.balanceOf(addr2.address)).to.equal(ethers.parseEther("99"));
            expect(await token.balanceOf(feeCollector.address)).to.equal(ethers.parseEther("1"));
        });

        it("does not charge fees for excluded accounts", async function () {
            await token.setFeeEnabled(true);
            await token.setFeeExclusion(addr1.address, true);

            await token.connect(addr1).transfer(addr2.address, ethers.parseEther("100"));

            expect(await token.balanceOf(addr2.address)).to.equal(ethers.parseEther("100"));
            expect(await token.balanceOf(feeCollector.address)).to.equal(0n);
        });
    });

    describe("pausing", function () {
        beforeEach(async function () {
            await token.mint(owner.address, ethers.parseEther("1000"));
        });

        it("allows pausers to pause and unpause transfers", async function () {
            await token.pause();
            await expect(token.transfer(addr1.address, ethers.parseEther("1"))).to.be.reverted;

            await token.unpause();
            await token.transfer(addr1.address, ethers.parseEther("1"));

            expect(await token.balanceOf(addr1.address)).to.equal(ethers.parseEther("1"));
        });

        it("rejects pause calls from accounts without the pauser role", async function () {
            await expect(token.connect(addr1).pause()).to.be.reverted;
        });
    });

    describe("burning", function () {
        it("allows holders to burn their own tokens", async function () {
            await token.mint(addr1.address, ethers.parseEther("100"));
            await token.connect(addr1).burn(ethers.parseEther("40"));

            expect(await token.balanceOf(addr1.address)).to.equal(ethers.parseEther("60"));
            expect(await token.totalSupply()).to.equal(ethers.parseEther("60"));
        });
    });
});
