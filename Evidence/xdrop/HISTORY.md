# Blindside ownership checks

This independent review compares the wallet in each published draw entry with Ethereum ERC-721 ownerOf(tokenId) at three public campaign timestamps. The collection is on Ethereum mainnet. The campaign's claim chain is a separate field.

Reproduce from Evidence/xdrop with Python 3.10+, Node 24.12+, curl and an Ethereum endpoint with historical state.

```sh
python3 history.py > observed.json
diff -u history.json observed.json
```

An optional first argument selects the RPC URL. The default is dRPC. An RPC error must not be counted as a mismatch. The script re-fetches the [campaign](https://xdrop.cruxdecussata.com/api/campaigns/blindside-blind-a8f6ba) and [proof](https://xdrop.cruxdecussata.com/api/campaigns/blindside-blind-a8f6ba/draw-proof), runs the signed capture and draw replay, checks adjacent block headers around each timestamp, then uses read-only Multicall3 calls. Each observation uses the last block at or before the event. Timestamps come from the campaign API. The operator's actual pre-draw validation block is unknown.

The historical reads rely on RPC responses. No historical InsumerAPI signatures were requested. The earlier signed samples are from December 21. For those samples the signed results[0].blockNumber and chainId locate the Ethereum read, and blockTimestamp allows a time check. The block hash is an independent RPC observation.

### Results

| UTC event | Ethereum block | All entries matching | Selected entries matching |
| --- | ---: | ---: | ---: |
| Dec 17 registration close | 26650817 | 123/123 | 30/30 |
| Dec 17 selection publication | 26651502 | 123/123 | 30/30 |
| Dec 19 claim deadline | 26665165 | 122/123 | 30/30 |

One unselected entry had a different owner by the deadline. No selected entry differed at any sampled block. This illustrates why a reviewer needs the decision block, campaign, collection and token ID alongside any signed collection-level check. A later balance check alone cannot reconstruct a prior decision.

These observations do not establish uninterrupted holdings, lock status, wallet authorization, claim eligibility, payout or a defect in the draw. At review the campaign API reported completed and unfunded, with no claim contract or claim Merkle root listed. CI tests the decoder and recorded counts offline. Live reproduction requires archive access.
