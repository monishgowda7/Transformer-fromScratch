#!/usr/bin/env python
# coding: utf-8

# In[1]:


get_ipython().system('pip install datasets')


# In[2]:


from datasets import load_dataset

df = load_dataset("Helsinki-NLP/opus_books", "en-fr")


# ### Dataset structure: `Helsinki-NLP/opus_books` (en-fr)
# 
# ```
# df (DatasetDict)
# └── train  (127,085 rows)
#     ├── id           : string
#     └── translation  : dict
#         ├── en : English sentence
#         └── fr : French sentence
# ```
# 
# | Field | Type | Example |
# |-------|------|---------|
# | `id` | string | `"0"` |
# | `translation["en"]` | string | `The Wanderer` |
# | `translation["fr"]` | string | `Le grand Meaulnes` |

# In[3]:


print(df["train"])


# In[4]:


print(df["train"]["translation"])


# In[5]:


print(len(df["train"]))


# In[6]:


import pandas as pd


# In[7]:


df = pd.DataFrame(df["train"][:])


# In[8]:


df


# In[9]:


df["english"] = df["translation"].apply(lambda x : x["en"])
df["french"] = df["translation"].apply(lambda x : x["fr"])


# In[10]:


df


# In[11]:


df = df[["id" ,"english" , "french"]]


# In[12]:


df


# In[13]:


french_sentence = df["french"]
english_sentence = df["english"]


# In[14]:


french_sentence


# In[15]:


if(len(french_sentence) == len(english_sentence)):
    print("ALL set with the data")

# here iam checking no rows in both senetnce


# # tokenizing the data -- subword level

# In[16]:


get_ipython().system('pip install -U "tokenizers>=0.22,<1.0"')


# In[17]:


import tokenizers
from tokenizers import Tokenizer
from tokenizers.models import BPE        # BYTE PAIR ENCODING
from tokenizers.trainers import BpeTrainer
from tokenizers.pre_tokenizers import Whitespace


# In[18]:


print(tokenizers.__version__)


# # french tokenizer model

# In[19]:


french_tokenizer = Tokenizer(BPE(unk_token = "[UNK]"))   # BYTE PAIR  encoding model is wraped by the Tokenizer which handles pre tokenizinf encoding and decoding

french_trainer = BpeTrainer(
    vocab_size = 16000,                     # length
    min_frequency = 2,                    # min repeats to make new token
    special_tokens = ["[PAD]" , "[UNK]" ,"[SOS]" ,"[EOS]"]   # i know
)

french_tokenizer.pre_tokenizer = Whitespace()       # split text into words and remove spaces before the BPE gets that 


# In[20]:


french_tokenizer.train_from_iterator(
    french_sentence,
    trainer = french_trainer
)


# In[21]:


a = "low low lwt"

output = french_tokenizer.encode(a)     # french tokennizer is trained

print(output.tokens)
print(output.ids)     #  give number to that word bigger the number mean more imp it is


# In[22]:


french_tokenizer.decode([83 ,1489])


# In[23]:


french_tokenizer.save("french_tokenizer.json")


# # english tokenizer model

# In[24]:


english_tokenizer = Tokenizer(BPE(unk_token = "[UNK]"))

english_trainer = BpeTrainer(
    vocab_size = 16000,
    min_frequery = 2,
    special_tokens = ["[UNK]" ,"[PAD]" ,"[SOS]" ,"[EOS]"]
)

english_tokenizer.pre_tokenizer = Whitespace()


# In[25]:


english_tokenizer.train_from_iterator(
    english_sentence,
    trainer = english_trainer
)

english_tokenizer.save("english_tokenizer.json")


# In[26]:


print("english vocab size :" , english_tokenizer.get_vocab_size())


# ## testing the tokenizer model

# In[27]:


french = "ghewj fhjdk hfejwk hfrejdk"
english = "hey there"


out_french = french_tokenizer.encode(french)
out_english = english_tokenizer.encode(english)

french_tokens = out_french.tokens
french_ids  = out_french.ids
english_tokens = out_english.tokens
english_ids = out_english.ids

print(french_ids)
print(english_ids)


# In[28]:


if((french_tokenizer.decode(french_ids)).split() == french_tokens):       # decode returns string
    print("french tokenizer all set")
if((english_tokenizer.decode(english_ids)).split() == english_tokens):
    print("english tokenizer all set")


# In[29]:


special_tokens = ["[UNK]","[PAD]","[SOS]","[EOS]"]

for token in special_tokens:
    print(token,
         "french ID : "  , french_tokenizer.token_to_id(token),    #token_to is same as encode ,but it encode only one token 
         "english ID : "  , english_tokenizer.token_to_id(token),
         )


# ### getting the ids for both french and english

# In[30]:


french_ids = [french_tokenizer.encode(sentence).ids  for sentence in french_sentence]
english_ids = [english_tokenizer.encode(sentence).ids  for sentence in english_sentence]


# In[31]:


print(french_ids[0])
print(english_ids[0])


print("\n---------------------------")
print("total french ids  : ", len(french_ids))
print("total english ids : ", len(english_ids))
print("---------------------------")


# ### adding SOS AND EOS to all ids

# In[32]:


fr_sos = french_tokenizer.token_to_id("[SOS]")   
fr_eos = french_tokenizer.token_to_id("[EOS]")    
en_sos = english_tokenizer.token_to_id("[SOS]")    
en_eos = english_tokenizer.token_to_id("[EOS]") 


french_ids = [[fr_sos] + ids + [fr_eos]  for ids in french_ids]
english_ids = [[en_sos] + ids + [en_eos]  for ids in english_ids]


# In[33]:


print("with SOS and EOS : " , french_ids[0])
print("with SOS and EOS : " , english_ids[0])


# In[34]:


# getting the length of each sentence(ids)

french_length  = [len(i)  for i in french_ids]
english_length  = [len(i)  for i in english_ids]


# ### getting MAX ,AVG length each sentence(ids)

# In[35]:


french_max = max(french_length)
english_max = max(english_length)

french_avg = sum(french_length) / len(french_length)
english_avg = sum(english_length) / len(english_length)

print("french max sentence(ids) :" ,french_max)
print("english max sentence(ids) :",english_max)
print("------------------------------------------------")
print("french average sentence(ids) :",french_avg)
print("english average sentence(ids) :",english_avg)


# In[36]:


import matplotlib.pyplot as plt

plt.figure(figsize=(10,5))

plt.hist(french_length , bins=50 ,alpha=0.6 , label = "french")
plt.hist(english_length , bins=50 ,alpha=0.4 , label = "english")

plt.xlabel("length of sentence(no of tokens)")
plt.ylabel("no of sentence")
plt.title("sentence length distribution")
plt.tight_layout()
plt.legend()


# In[37]:


import numpy as np


fr_95 = np.percentile(french_length ,95)
en_95 = np.percentile(english_length ,95)

print("95 percentile of french length :" , fr_95)
print("95 percentile of english length :" , en_95)


fr_99 = np.percentile(french_length ,99)
en_99 = np.percentile(english_length ,99)

print("99 percentile of french length :" , fr_99)
print("99 percentile of english length :" , en_99)


# In[45]:


# setting  sentence with max length restriction

max_length = int(np.ceil(max(fr_99 , en_99)))
print(type(max_length))
print("max length : " , max_length)


french_ids = [ (row[:max_length-1] + [fr_eos]) if len(row) > max_length else row for row in french_ids]
english_ids = [ (row[:max_length-1] + [en_eos]) if len(row) > max_length else row for row in english_ids]


# In[46]:


print("max french length : " ,max(map(len,french_ids)))
print("max english length : " ,max(map(len,english_ids)))


# In[48]:


# padding for the shorter length sentence

fr_pad = french_tokenizer.token_to_id("[PAD]")
en_pad = english_tokenizer.token_to_id("[PAD]")

print(fr_pad ,en_pad)


# ### padding with pytorch tensor

# In[50]:


# ex sen-1 : [21 35 23 43 32 43]
#    sen-2 : [25 32 21 pad pad pad]     this place i need to apply padding

import torch 

def padded_sequence(ids , pad_id , max_length):
    padded_sequence = []

    for row in ids:

        padding_length = max_length- len(row)

        padded_row = row + [pad_id] *padding_length

        padded_sequence.append(padded_row)

    return torch.tensor(padded_sequence, dtype=torch.long)    # list to pytorch tensor


# In[52]:


french_tensor = padded_sequence(french_ids ,fr_pad ,max_length)
english_tensor = padded_sequence(english_ids ,en_pad ,max_length)


# In[53]:


print(french_tensor)


# In[58]:


print(french_tensor.shape)
print(english_tensor.shape)


# ## Dividing data into training testing and validation

# In[63]:


from torch.utils.data import TensorDataset ,random_split

full_dataset = TensorDataset(
    french_tensor,
    english_tensor
)

# randomly splitting the data
training_data , testing_data , validation_data  = random_split(
    full_dataset,
    [0.8,0.1,0.1],        # divideing traing:testing:validation = 0.8:0.1:0.1
    generator =torch.Generator().manual_seed(42)            # randomly splitting
) 


# In[65]:


print(len(training_data))
print(len(testing_data))
print(len(validation_data))


# #### Dataloader

# In[81]:


from torch.utils.data import DataLoader

Batch_SIZE=64

train_loader = DataLoader(
    training_data,
    batch_size=Batch_SIZE,
    shuffle = True
)

test_loader = DataLoader(
    testing_data,
    batch_size=Batch_SIZE,
    shuffle = False
)

validation_loader = DataLoader(
    validation_data,
    batch_size=Batch_SIZE,
    shuffle = False
)


# In[82]:


for french_batch , english_batch in train_loader:
    print(french_batch.shape)
    print(english_batch.shape)
    break


# In[83]:


print(len(train_loader))


# In[84]:


print(1589*64)

