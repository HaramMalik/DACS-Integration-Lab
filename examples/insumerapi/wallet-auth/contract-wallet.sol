// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
// Test fixture only; not a production wallet.
contract TestContractWallet {
 address public owner;
 address private immutable administrator;
 function setOwner(address signer) external { require(msg.sender == administrator); owner = signer; }
 constructor(address signer) { administrator = msg.sender; owner = signer; }
 function isValidSignature(bytes32 digest, bytes calldata signature) external view returns (bytes4) {
  if (signature.length != 65) return 0xffffffff;
  bytes32 r; bytes32 s; uint8 v;
  assembly { r := calldataload(signature.offset) s := calldataload(add(signature.offset,32)) v := byte(0,calldataload(add(signature.offset,64))) }
  address recovered = ecrecover(digest,v,r,s);
  return recovered != address(0) && recovered == owner ? bytes4(0x1626ba7e) : bytes4(0xffffffff);
 }
}
