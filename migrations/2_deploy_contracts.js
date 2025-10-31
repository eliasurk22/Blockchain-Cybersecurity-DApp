const MusicCopyright = artifacts.require("MusicCopyright");

module.exports = function (deployer) {
  deployer.deploy(MusicCopyright, { gas: 6721975 });
};
