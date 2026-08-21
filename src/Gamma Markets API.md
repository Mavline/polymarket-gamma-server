Gamma Markets API
Overview
All market data necessary for market resolution is available on-chain (ie ancillaryData in UMA 00 request), but Polymarket also provides a hosted service, Gamma, that indexes this data and provides additional market metadata (ie categorization, indexed volume, etc). This service is made available through a REST API. For public users, this resource read only and can be used to fetch useful information about markets for things like non-profit research projects, alternative trading interfaces, automated trading systems etc.
​
Endpoint
https://gamma-api.polymarket.com


Gamma Structure
Gamma provides some organizational models. These include events, and markets. The most fundamental element is always markets and the other models simply provide additional organization.
​
Detail
Market
Contains data related to a market that is traded on. Maps onto a pair of clob token ids, a market address, a question id and a condition id
Event
Contains a set of markets
Variants:
Event with 1 market (i.e., resulting in an SMP)
Event with 2 or more markets (i.e., resulting in an GMP)
​
Example
[Event] Where will Barron Trump attend College?
[Market] Will Barron attend Georgetown?
[Market] Will Barron attend NYU?
[Market] Will Barron attend UPenn?
[Market] Will Barron attend Harvard?
[Market] Will Barron attend 



Gamma Markets API
Get Markets
Retrieves a list of markets with various filtering and sorting options.

GET
/
markets

Try it
​
Markets
Get markets.
Note: Markets can be traded via the CLOB if enableOrderBook is true.
Query Parameters
​
limit
integer
Limit query results

​
offset
integer
Pagination offset

​
order
string
Key to sort by

​
ascending
boolean
Sort direction, defaults to true, requires the order parameter

​
id
integer
ID of a single market to query, can be used multiple times to fetch multiple markets

​
slug
string
Slug of a single market to query, can be used multiple times to fetch multiple markets

​
archived
boolean
Filter by archived status

​
active
boolean
Filter by active status

​
closed
boolean
Filter by closed status

​
clob_token_ids
string
Filter by clob token ID, can be used multiple times

​
condition_ids
string
Filter by condition ID, can be used multiple times

​
liquidity_num_min
number
Filter by minimum liquidity

​
liquidity_num_max
number
Filter by maximum liquidity

​
volume_num_min
number
Filter by minimum volume

​
volume_num_max
number
Filter by maximum volume

​
start_date_min
string<date-time>
Filter by minimum start date

​
start_date_max
string<date-time>
Filter by maximum start date

​
end_date_min
string<date-time>
Filter by minimum end date

​
end_date_max
string<date-time>
Filter by maximum end date

​
tag_id
integer
Filter by tag ID

​
related_tags
boolean
Include events with related tags, requires the tag_id parameter

Response
200

200
application/json
A list of markets

​
id
integerrequired
The unique identifier of the market

​
slug
stringrequired
The slug of the market

​
archived
boolean
Whether the market is archived

​
active
boolean
Whether the market is active

​
closed
boolean
Whether the market is closed

​
liquidity
number
The liquidity of the market

​
volume
number
The trading volume of the market

​
start_date
string<date-time>
The start date of the market

​
end_date
string<date-time>
The end date of the market

Get Events
Fetches a list of events with various filtering and sorting options.

GET
/
events

Try it
​
Events
Get events.
Note: Markets can be traded via the CLOB if enableOrderBook is true.
Query Parameters
​
limit
integer
Limit query results

​
offset
integer
Pagination offset

​
order
string
Key to sort by

​
ascending
boolean
Sort direction, defaults to true, requires the order parameter

​
id
integer
ID of a single event to query, can be used multiple times to fetch multiple events

​
slug
string
Slug of a single event to query, can be used multiple times to fetch multiple events

​
archived
boolean
Filter by archived status

​
active
boolean
Filter by active status

​
closed
boolean
Filter by closed status

​
liquidity_min
number
Filter by minimum liquidity

​
liquidity_max
number
Filter by maximum liquidity

​
volume_min
number
Filter by minimum volume

​
volume_max
number
Filter by maximum volume

​
start_date_min
string
Filter by minimum start date

​
start_date_max
string
Filter by maximum start date

​
end_date_min
string
Filter by minimum end date

​
end_date_max
string
Filter by maximum end date

​
tag
string
Filter by tag labels

​
tag_id
integer
Filter by tag ID

​
related_tags
boolean
Include events with related tags, requires the tag_id parameter

​
tag_slug
string
Filter by tag slug

Response
200

200
application/json
Successful response

​
id
integer
Event ID

​
slug
string
Event slug

​
liquidity
number
Liquidity of the event

​
volume
number
Volume of the event

​
start_date
string
Start date of the event

​
end_date
string
End date of the event

​
tags
string[]
Tags associated with the event

Get User Positions (Data-API)
Fetches current positions for a given user address, optionally filtered by market or event and other parameters.

GET
/
positions

Try it
Query Parameters
​
user
stringrequired
The Polygon/Profile address of the user. i.e. 0x6f05f5c...

​
market
string
One or more conditionIds, comma separated. Cannot be used with eventId.

​
sizeThreshold
numberdefault:1
The minimum position size to include. Defaults to 1.0.

​
redeemable
boolean
Filter positions that are redeemable.

​
mergeable
boolean
Filter positions that are mergeable.

​
title
string
Filter by market title.

​
eventId
string
The ID of the event. Cannot be used with market.

​
limit
integerdefault:50
Max number of positions to return. Defaults to 50, max is 500.

Required range: x <= 500
​
offset
integerdefault:0
Index to start paginated results from. Defaults to 0.

​
sortBy
enum<string>
Criteria to sort results by:

TOKENS
CURRENT
INITIAL
CASHPNL
PERCENTPNL
TITLE
RESOLVING
PRICE
Available options: TOKENS, CURRENT, INITIAL, CASHPNL, PERCENTPNL, TITLE, RESOLVING, PRICE 
​
sortDirection
enum<string>default:DESC
Sorting direction, either ASC or DESC. Defaults to DESC.

Available options: ASC, DESC 
Response
200

200
application/json
A list of user positions

​
proxyWallet
string
​
asset
string
​
conditionId
string
​
size
number
​
avgPrice
number
​
initialValue
number
​
currentValue
number
​
cashPnl
number
​
percentPnl
number
​
totalBought
number
​
realizedPnl
number
​
percentRealizedPnl
number
​
curPrice
number
​
redeemable
boolean
​
title
string
​
slug
string
​
icon
string<uri>
​
eventSlug
string
​
outcome
string
​
outcomeIndex
integer
​
oppositeOutcome
string
​
oppositeAsset
string
​
endDate
string<date>
​
negativeRisk
boolean

Get User On-Chain Activity (Data-API)
Returns trades and activity history for a specified wallet, optionally filtered by market, type, time, and side.

GET
/
activity

Try it
Query Parameters
​
user
stringrequired
The address of the user in question

​
limit
integerdefault:100
Max number of trades to return (default 100, max 500)

Required range: x <= 500
​
offset
integerdefault:0
Starting index for pagination

​
market
string
Comma-separated list of market condition IDs to filter

​
type
string
Activity types to filter (comma-separated).
Options: TRADE, SPLIT, MERGE, REDEEM, REWARD, CONVERSION

​
start
integer
Start timestamp (in seconds)

​
end
integer
End timestamp (in seconds)

​
side
enum<string>
Side of trade (BUY or SELL). Applies only to trades.

Available options: BUY, SELL 
​
sortBy
enum<string>
Field to sort by (TIMESTAMP, TOKENS, CASH). Defaults to TIMESTAMP.

Available options: TIMESTAMP, TOKENS, CASH 
​
sortDirection
enum<string>default:DESC
Sort order. Defaults to DESC.

Available options: ASC, DESC 
Response
200 - application/json
List of user activities

​
proxyWallet
string
​
timestamp
integer
​
conditionId
string
​
type
string
​
size
number
​
usdcSize
number
​
transactionHash
string
​
price
number
​
asset
string
​
side
string
​
outcomeIndex
integer
​
title
string
​
slug
string
​
icon
string
​
eventSlug
string
​
outcome
string
​
name
string
​
pseudonym
string
​
bio
string
​
profileImage
string
​
profileImageOptimized
string

Get Market Holders (Data-API)
Fetches the top holders of a specified market token.

GET
/
holders

Try it
Query Parameters
​
market
stringrequired
The market (conditionId) to query.

​
limit
integerdefault:100
Maximum number of holders to return. Defaults to 100.

Response
200 - application/json
A list of token holders

​
token
string
​
holders
object[]
Hide child attributes

​
proxyWallet
string
​
bio
string
​
asset
string
​
pseudonym
string
​
amount
number
​
displayUsernamePublic
boolean
​
outcomeIndex
integer
​
name
string
​
profileImage
string
​
profileImageOptimized
string

Get Holdings Value (Data-API)
Get the value of a users’ holdings across all markets.

GET
/
value

Try it
Query Parameters
​
user
stringrequired
The address of the user in question.

Example:
"0x0166a90c13a7273af742381b6cd7b098dbb00000"

​
market
string
The conditionId of the market(s). Supports multiple CSV-separated values.

Example:
"market1,market2"

Response
200

200
application/json
Successfully fetched the total value

​
user
string
Address of the user

Example:
"0x0166a90c13a7273af742381b6cd7b098dbb00000"

​
value
number
Total USD value of the user's positions

Example:
0.483401645205675

Subgraph
Overview
​
Subgraph Overview
Polymarket has written and open sourced a subgraph that provides, via a GraphQL query interface, useful aggregate calculations and event indexing for things like volume, user position, market and liquidity data. The subgraph updates in real time to be able to be mixed, and match core data from the primary Polymarket interface, providing positional data, activity history and more. The subgraph can be hosted by anyone but is also hosted and made publicly available by a 3rd party provider, Goldsky.
​
Source
The Polymarket subgraph is entirely open source and can be found on the Polymarket Github.
Subgraph Github Repository
Note: The available models/schemas can be found in the schema.graphql file.
​
Hosted Version
The subgraphs are hosted on goldsky, each with an accompanying GraphQL playground:
Orders subgraph: https://api.goldsky.com/api/public/project_cl6mb8i9h0003e201j6li0diw/subgraphs/orderbook-subgraph/0.0.1/gn
Positions subgraph: https://api.goldsky.com/api/public/project_cl6mb8i9h0003e201j6li0diw/subgraphs/positions-subgraph/0.0.7/gn
Activity subgraph: https://api.goldsky.com/api/public/project_cl6mb8i9h0003e201j6li0diw/subgraphs/activity-subgraph/0.0.4/gn
Open Interest subgraph: https://api.goldsky.com/api/public/project_cl6mb8i9h0003e201j6li0diw/subgraphs/oi-subgraph/0.0.6/gn
PNL subgraph: https://api.goldsky.com/api/public/project_cl6mb8i9h0003e201j6li0diw/subgraphs/pnl-subgraph/0.0.14/gn

Resolution
​
UMA Optimistic Oracle Integration
​
Overview
Polymarket leverages UMA’s Optimistic Oracle (OO) to resolve arbitrary questions, permissionlessly. From UMA’s docs:
“UMA’s Optimistic Oracle allows contracts to quickly request and receive data information … The Optimistic Oracle acts as a generalized escalation game between contracts that initiate a price request and UMA’s dispute resolution system known as the Data Verification Mechanism (DVM). Prices proposed by the Optimistic Oracle will not be sent to the DVM unless it is disputed. If a dispute is raised, a request is sent to the DVM. All contracts built on UMA use the DVM as a backstop to resolve disputes. Disputes sent to the DVM will be resolved within a few days — after UMA tokenholders vote on what the correct outcome should have been.”
To allow CTF markets to be resolved via the OO, Polymarket developed a custom adapter contract called UmaCtfAdapter that provides a way for the two contract systems to interface.
​
Clarifications
Recent versions (v2+) of the UmaCtfAdapter also include a bulletin board feature that allows market creators to issue “clarifications”. Questions that allow updates will include the sentence in their ancillary data:
“Updates made by the question creator via the bulletin board on 0x6A5D0222186C0FceA7547534cC13c3CFd9b7b6A4F74 should be considered. In summary, clarifications that do not impact the question’s intent should be considered.”
Where the transaction reference outlining what outlining should be considered.
​
Resolution Process
​
Actions
Initiate - Binary CTF markets are initialized via the UmaCtfAdapter’s initialize() function. This stores the question parameters on the contract, prepares the CTF and requests a price for a question from the OO. It returns a questionID that is also used to reference on the UmaCtfAdapter. The caller provides:
ancillaryData - data used to resolve a question (i.e the question + clarifications)
rewardToken - ERC20 token address used for payment of rewards and fees
reward - Reward amount offered to a successful proposer. The caller must have set allowance so that the contract can pull this reward in.
proposalBond - Bond required to be posted by OO proposers/disputers. If 0, the default OO bond is used.
liveness - UMA liveness period in seconds. If 0, the default liveness period is used.
Propose Price - Anyone can then propose a price to the question on the OO. To do this they must post the proposalBond. The liveness period begins after a price is proposed.
Dispute - Anyone that disagrees with the proposed price has the opportunity to dispute the price by posting a counter bond via the OO, this proposed will now be escalated to the DVM for a voter-wide vote.
​
Possible Flows
When the first proposed price is disputed for a questionID on the adapter, a callback is made and posted as the reward for this new proposal. This means a second questionID, making a new questionID to the OO (the reward is returned before the callback is made and posted as the reward for this new proposal). This allows for a second round of resolution, and correspondingly a second dispute is required for it to go to the DVM. The thinking behind this is to doubles the cost of a potential griefing vector (two disputes are required just one) and also allows far-fetched (incorrect) first price proposals to not delay the resolution. As such there are two possible flows:
Initialize (CTFAdapter) -> Propose (OO) -> Resolve (CTFAdapter)
Initialize (CTFAdaptor) -> Propose (OO) -> Challenge (OO) -> Propose (OO) -> Resolve (CTFAdaptor)
Initialize (CTFAdaptor) -> Propose (OO) -> Challenge (OO) -> Propose (OO) -> Challenge (CtfAdapter) -> Resolve (CTFAdaptor)
​
Deployed Addresses
​
v3.0
Network	Address
Polygon Mainnet	0x2F5e3684cb1F318ec51b00Edba38d79Ac2c0aA9d
​
v2.0
Network	Address
Polygon Mainnet	0x6A9D0222186C0FceA7547534cC13c3CFd9b7b6A4F74
​
v1.0
Network	Address
Polygon Mainnet	0xC8B122858a4EF82C2d4eE2E6A276C719e692995130
​
Additional Resources
Audit
Source Code
UMA Documentation
UMA Oracle Portal

Liquidity Rewards
Polymarket provides incentives aimed at catalyzing the supply and demand side of the marketplace. Specifically there is a public liquidity rewards program as well as one-ff public pnl/volume competitions.

​
Overview
By posting resting limit orders, liquidity providers (makers) are automatically eligible for Polymarket’s incentive program. The overall goal of this program is to catalyze a healthy, liquid marketplace. We can further define this as creating incentives that:
Catalyze liquidity across all markets
Encourage liquidity throughout a market’s entire lifecycle
Motivate passive, balanced quoting tight to a market’s mid-point
Encourages trading activity
Discourages blatantly exploitative behaviors
This program is heavily inspired by dYdX’s liquidity provider rewards which you can read more about here. In fact, the incentive methodology is essentially a copy of dYdX’s successful methodology but with some adjustments including specific adaptations for binary contract markets with distinct books, no staking mechanic a slightly modified order utility-relative depth function and reward amounts isolated per market. Rewards are distributed directly to the maker’s addresses daily at midnight UTC.
​
Methodology
Polymarket liquidity providers will be rewarded based on a formula that rewards participation in markets (complementary consideration!), boosts two-sided depth (single-sided orders still score), and spread (vs. mid-market, adjusted for the size cutoff!). Each market still configure a max spread and min size cutoff within which orders are considered the average of rewards earned is determined by the relative share of each participant’s Qn in market m.
Variable	Description
$	order position scoring function
v	max spread from midpoint (in cents)
s	spread from size-cutoff-adjusted midpoint
b	in-game multiplier
m	market
m’	market complement (i.e NO if m = YES)
n	trader index
u	sample index
c	scaling factor (currently 3.0 on all markets)
Qne	point total for book one for a sample
Qno	point total for book two for a sample
Spread%	distance from midpoint (bps or relative) for order n in market m
BidSize	share-denominated quantity of bid
AskSize	share-denominated quantity of ask

Overview
All outcomes on Polymarket are tokenized on the Polygon network. Specifically, Polymarket outcomes shares are binary outcomes (ie “YES” and “NO”) using Gnosis’ Conditional Token Framework (CTF). They are distinct ERC1155 tokens related to a parent condition and backed by the same collateral. More technically, the binary outcome tokens are referred to as “positionIds” in Gnosis’s documentation. “PositionIds” are derived from a collateral token and distinct “collectionIds”. “CollectionIds” are derived from a “parentCollectionId”, (always bytes32(0) in our case) a “conditionId”, and a unique “indexSet”. The “indexSet” is a 256 bit array denoting which outcome slots are in an outcome collection; it MUST be a nonempty proper subset of a condition’s outcome slots. In the binary case, which we are interested in, there are two “indexSets”, one for the first outcome and one for the second. The first outcome’s “indexSet” is 0b01 = 1 and the second’s is 0b10 = 2. The parent “conditionId” (shared by both “collectionIds” and therefore “positionIds”) is derived from a “questionId” (a hash of the UMA ancillary data), an “oracle” (the UMA adapter V2), and an “outcomeSlotCount” (always 2 in the binary case). The steps for calculating the ERC1155 token ids (positionIds) is as follows:
Get the conditionId
Function:
getConditionId(oracle, questionId, outcomeSlotCount)
Inputs:
oracle: address - UMA adapter V2
questionId: bytes32 - hash of the UMA ancillary data
outcomeSlotCount: uint - 2 for binary markets
Get the two collectionIds
Function:
getCollectionId(parentCollectionId, conditionId, indexSet)
Inputs:
parentCollectionId: bytes32 - bytes32(0)
conditionId: bytes32 - the conditionId derived from (1)
indexSet: uint - 1 (0b01) for the first and 2 (0b10) for the second.
Get the two positionIds
Function:
getPositionId(collateralToken, collectionId)
Inputs:
collateralToken: IERC20 - address of ERC20 token collateral (USDC)
collectionId: bytes32 - the two collectionIds derived from (3)
Leveraging the relations above, specifically “conditionIds” -> “positionIds” the Gnosis CTF contract allows for “splitting” and “merging” full outcome sets. We explore these actions and provide code examples below.

Splitting USDC
At any time, after a condition has been prepared on the CTF contract (via prepareCondition), it is possible to “split” collateral into a full (position) set. In other words, one unit USDC can be split into 1 YES unit and 1 NO unit. If splitting from the collateral, the CTF contract will attempt to transfer amount collateral from the message sender to itself. If successful, amount stake will be minted in the split target positions. If any of the transfers, mints, or burns fail, the transaction will revert. The transaction will also revert if the given partition is trivial, invalid, or refers to more slots than the condition is prepared with. This operation happens via the splitPosition() function on the CTF contract with the following parameters:
collateralToken: IERC20 - The address of the positions’ backing collateral token.
parentCollectionId: bytes32 - The ID of the outcome collections common to the position being split and the split target positions. Null in Polymarket case.
conditionId: bytes32 - The ID of the condition to split on.
partition: uint[] - An array of disjoint index sets representing a nontrivial partition of the outcome slots of the given condition. E.G. A|B and C but not A|B and B|C (is not disjoint). Each element’s a number which, together with the condition, represents the outcome collection. E.G. 0b110 is A|B, 0b010 is B, etc. In the Polymarket case 1|2.
amount - The amount of collateral or stake to split. Also the number of full sets to receive.

Merging Tokens
In addition to splitting collateral for a full set, the inverse can also happen; a full set can be “merged” for collateral. This operation can again happen at any time after a condition has been prepared on the CTF contract. One unit of each position in a full set is burned in return for 1 collateral unit. This operation happens via the mergePositions() function on the CTF contract with the following parameters:
collateralToken: IERC20 - The address of the positions’ backing collateral token.
parentCollectionId: bytes32 - The ID of the outcome collections common to the position being merged and the merge target positions. Null in Polymarket case.
conditionId: bytes32 - The ID of the condition to merge on.
partition: uint[] - An array of disjoint index sets representing a nontrivial partition of the outcome slots of the given condition. E.G. A|B and C but not A|B and B|C (is not disjoint). Each element’s a number which, together with the condition, represents the outcome collection. E.G. 0b110 is A|B, 0b010 is B, etc. In the Polymarket case 1|2.
amount - The number of full sets to merge. Also the amount of collateral to receive.

Reedeeming Tokens
Once a condition has had it’s payouts reported (ie by the UMACTFAdapter calling reportPayouts on the CTF contract), users with shares in the winning outcome can redeem them for the underlying collateral. Specifically, users can call the redeemPositions function on the CTF contract which will burn all valuable conditional tokens in return for collateral according to the reported payout vector. This function has the following parameters:
collateralToken: IERC20 - The address of the positions’ backing collateral token.
parentCollectionId: bytes32 - The ID of the outcome collections common to the position being redeemed. Null in Polymarket case.
indexSets: uint[] - The ID of the condition to redeem.
indexSets: uint[] - An array of disjoint index sets representing a nontrivial partition of the outcome slots of the given condition. E.G. A|B and C but not A|B and B|C (is not disjoint). Each element’s a number which, together with the condition, represents the outcome collection. E.G. 0b110 is A|B, 0b010 is B, etc. In the Polymarket case 1|2.

Deployment and Additional Information
​
Deployment
The CTF contract is deployed (and verified) at the following addresses:
Network	Deployed Address
Polygon Mainnet	0x4D97DCd97eC945f40cF65F87097ACe5EA0476045

Proxy wallet
​
Overview
When a user first uses Polymarket.com to trade they are prompted to create a wallet. When they do this, a 1 of 1 multisig is deployed to Polygon which is controlled/owned by the accessing EOA (either MetaMask wallet or MagicLink wallet). This proxy wallet is where all the user’s positions (ERC1155) and USDC (ERC20) are held.
Using proxy wallets allows Polymarket to provide an improved UX where multi-step transactions can be executed atomically and transactions can be relayed by relayers on the gas station network. If you are a developer looking to programmatically access positions you accumulated via the Polymarket.com interface, you can either continue using the smart contract wallet by executing transactions through it from the owner account, or you can transfer these assets to a new address using the owner account.
​
Deployments
Each user has their own proxy wallet (and thus proxy wallet address) but the factories are available at the following deployed addresses on the Polygon network:
Address	Details
0xaacfeea03eb1561c4e67d661e40682bd20e3541b	Gnosis safe factory – Gnosis safes are used for all MetaMask users
0xaB45c54AB0c941a2F231C04C3f49182e1A254052	Polymarket proxy factory – Polymarket custom proxy contracts are used for all MagicLink users

Overview
Certain events which meet the criteria of being “winner-take-all” may be deployed as “negative risk” events/markets. The Gamma API includes a boolean field on events, negRisk, which indicates whether the event is negative risk.
Negative risk allows for increased capital efficiency by relating all markets within events via a convert action. More explicitly, a NO share in any market can be converted into 1 YES share in all other markets. Converts can be exercised via the Negative Adapter. You can read more about negative risk here.
​
Augmented Negative Risk
There is a known issue with the negative risk architecture which is that the outcome universe must be complete before conversions are made or otherwise conversion will “cost” something. In most cases, the outcome universe can be made complete by deploying all the named outcomes and then an “other” option. But in some cases this is undesirable as new outcomes can come out of nowhere and you’d rather them be directly named versus grouped together in an “other”.
To fix this, some markets use a system of “augmented negative risk”, where named outcomes, a collection of unnamed outcomes, and an other is deployed. When a new outcome needs to be added, an unnamed outcome can be clarified to be the new outcome via the bulletin board. This means the “other” in the case of augmented negative risk can effectively change definitions (outcomes can be taken out of it).
As such, trading should only happen on the named outcomes, and the other outcomes should be ignored until they are named or until resolution occurs. The Polymarket UI will not show unnamed outcomes.
If a market becomes resolvable and the correct outcome is not named (originally or via placeholder clarification), it should resolve to the “other” outcome. An event can be considered “augmented negative risk” when enableNegRisk is true AND negRiskAugmented is true.
The naming conventions are as follows:
​
Original Outcomes
Outcome A
Outcome B
…
​
Placeholder Outcomes
Person A -> can be clarified to a named outcome
Person B -> can be clarified to a named outcome
…
​
Explicit Other
Other -> not meant to be traded as the definition of this changes as placeholder outcomes are clarified to named outcomes
