# 基础搭建

### tokens表
tokens表是为了维护token信息，数据信息如下
```json
   {
      "id": 1,
      "chainId": 1,
      "chainName": "EthereumMainnet",
      "symbol": "ETH",
      "aliasName": "ETH",
      "address": "0x0000000000000000000000000000000000000000",
      "decimals": 18,
      "icon": "https://cdn.fireflylabs.app/public/token/eth_logo.png",
      "onChainName": "ETH",
      "currencyTags": [
        {
          "tagName": "Gas",
          "tagLogo": "https://cdn.fireflylabs.app/uploads/7aed07e0-a5f7-4171-9227-8b66b8eeee28.png"
        }
      ]
    },
```

你需要做的内容是将数据库表建好，然后能进行增删改查，以及批量导入tokens信息，和可以导出模板信息

### chains表
chains是维护链信息的表
```json
 {
      "chainId": 42161,
      "netCode": 4,
      "name": "ArbitrumOneMainnet",
      "aliasName": "Arbitrum",
      "icon": "https://cdn.fireflylabs.app/public/chain/ArbitrumOne.png",
      "explorer": "https://arbiscan.io/",
      "depositContract": "0xcbCD511CcF92Da77245C4aE936e574B630FF0001",
      "cctp1": "0x19330d10D9Cc8751218eaf51E8885D058642E08A",
      "cctp2": "0x28b5a0e9C621a5BadaA536219b3a228C8168cf5d",
      "domain": 3,
    },
```
你需要做的内容是将数据库表建好，然后能进行增删改查，以及批量导入tokens信息，和可以导出模板信息

### 初始化数据
当前目录下有initData数据包含tokens和chains数据请你按照上面的数据结构将数据导入进去
并且帮我在初始化种子数据脚本上加上数据导入的代码